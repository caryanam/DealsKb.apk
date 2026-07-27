import { useCallback, useEffect, useRef, useState } from 'react';
import { getAuctionWsUrl } from '../constants/api';
import { productsApi } from '../api/products';
import { useAuthStore } from '../store/authStore';
import type { Bid, WsEvent } from '../types';

interface UseWebSocketOptions {
  productId: string;
  enabled?: boolean;
}

interface WebSocketState {
  isConnected: boolean;
  bids: Bid[];
  timeRemaining: number;
  auctionStatus: string;
  currentBid: number;
  winnerId?: string;
  winningBid?: number;
  error?: string | null;
}

const normalizeBid = (bid: any): Bid => {
  return {
    bid_id: String(bid.bid_id || bid.id || 'b_' + Math.random().toString(36).substr(2, 9)),
    product_id: String(bid.product_id || ''),
    user_id: String(bid.user_id || bid.bidder_id || bid.bidderId || ''),
    amount: Number(bid.amount) || 0,
    user_name: String(bid.user_name || bid.bidder_name || bid.bidderName || 'Anonymous'),
    created_at: String(bid.created_at || bid.time || new Date().toISOString()),
  };
};

export const useWebSocket = ({ productId, enabled = true }: UseWebSocketOptions) => {
  const { token, user } = useAuthStore();
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttempts = useRef(0);

  const [state, setState] = useState<WebSocketState>({
    isConnected: false,
    bids: [],
    timeRemaining: 1800, // default fallback
    auctionStatus: 'pending',
    currentBid: 0,
    error: null,
  });

  const statusRef = useRef(state.auctionStatus);
  useEffect(() => {
    statusRef.current = state.auctionStatus;
  }, [state.auctionStatus]);

  // Load initial product details and bid history from REST APIs
  const syncAuctionData = useCallback(async (silent = false) => {
    if (!productId || productId === 'undefined') return;
    try {
      if (!silent) {
        setState((prev) => ({ ...prev, error: null }));
      }
      
      let product: any = null;
      let bidsList: any[] = [];
      let fetchError: any = null;

      // Try loading product details
      try {
        const productRes = token 
          ? await productsApi.getProduct(productId) 
          : await productsApi.getPublicProduct(productId);
        product = productRes.data;
      } catch (err: any) {
        console.warn('[REST Sync] Private getProduct failed, falling back to public endpoint', err);
        try {
          const productRes = await productsApi.getPublicProduct(productId);
          product = productRes.data;
        } catch (pubErr) {
          fetchError = pubErr;
        }
      }

      // Try loading bids
      try {
        const bidsRes = token 
          ? await productsApi.getBids(productId) 
          : await productsApi.getPublicBids(productId);
        bidsList = Array.isArray(bidsRes.data) ? bidsRes.data : [];
      } catch (err: any) {
        console.warn('[REST Sync] Private getBids failed, falling back to public endpoint', err);
        try {
          const bidsRes = await productsApi.getPublicBids(productId);
          bidsList = Array.isArray(bidsRes.data) ? bidsRes.data : [];
        } catch (pubErr) {
          if (!fetchError) fetchError = pubErr;
        }
      }

      if (!product) {
        throw fetchError || new Error('Product not found');
      }

      const normalizedBids = bidsList.map(normalizeBid);
      const latestBid = normalizedBids[0];

      setState((prev) => ({
        ...prev,
        auctionStatus: product.status || 'pending',
        currentBid: product.current_bid || latestBid?.amount || 0,
        bids: normalizedBids,
        winnerId: product.winner_id || undefined,
        winningBid: product.current_bid || latestBid?.amount || undefined,
      }));
    } catch (err: any) {
      console.error('[REST Sync Error]', err);
      if (!silent) {
        const msg = err.response?.data?.detail || err.response?.data?.message || err.message || 'Failed to retrieve listing parameters.';
        setState((prev) => ({ ...prev, error: msg }));
      }
    }
  }, [productId, token]);

  useEffect(() => {
    syncAuctionData();
  }, [syncAuctionData]);

  // Fallback REST polling if socket is offline
  useEffect(() => {
    if (!productId || state.isConnected) return undefined;
    const interval = setInterval(() => {
      syncAuctionData(true);
    }, 2000);
    return () => clearInterval(interval);
  }, [productId, state.isConnected, syncAuctionData]);

  // When timer hits zero, retry syncing with backend every 2s until auction status is updated
  useEffect(() => {
    if (state.timeRemaining > 0 || state.auctionStatus !== 'live') return undefined;
    syncAuctionData(true);
    const interval = setInterval(() => {
      syncAuctionData(true);
    }, 2000);
    return () => clearInterval(interval);
  }, [state.timeRemaining, state.auctionStatus, syncAuctionData]);

  // Local real-time smooth timer decrement
  useEffect(() => {
    if (state.auctionStatus !== 'live') return undefined;
    const tick = setInterval(() => {
      setState((prev) => ({
        ...prev,
        timeRemaining: prev.timeRemaining > 0 ? prev.timeRemaining - 1 : 0,
      }));
    }, 1000);
    return () => clearInterval(tick);
  }, [state.auctionStatus]);

  const connect = useCallback(() => {
    if (!productId || productId === 'undefined' || !enabled) return;

    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    try {
      const tokenQuery = token ? `?token=${token}` : '';
      const url = `${getAuctionWsUrl(productId)}${tokenQuery}`;
      console.log(`[WS] Connecting to: ${url}`);
      
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        setState((prev) => ({ ...prev, isConnected: true, error: null }));
        reconnectAttempts.current = 0;
        console.log('[WS] Connected to auction websocket channel.');
      };

      ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          console.log('[WS] Received socket event:', payload);

          const eventName = payload.event || payload.type;
          const data = payload.data || payload;

          switch (eventName) {
            case 'auction_cancelled':
              setState((prev) => ({
                ...prev,
                auctionStatus: 'cancelled',
                timeRemaining: 0,
                error: data.reason || 'Auction was cancelled by an administrator.',
              }));
              break;

            case 'state':
              setState((prev) => ({
                ...prev,
                auctionStatus: data.status || prev.auctionStatus,
                currentBid: data.current_bid !== undefined ? data.current_bid : prev.currentBid,
                timeRemaining: data.time_left !== undefined ? data.time_left : (data.timer !== undefined ? data.timer : (data.time_remaining !== undefined ? data.time_remaining : prev.timeRemaining)),
                winnerId: data.winner_id || data.highest_bidder_id || prev.winnerId,
                winningBid: data.winning_bid || data.current_bid || prev.winningBid,
                bids: Array.isArray(data.bids) ? data.bids.map(normalizeBid) : prev.bids,
              }));
              break;

            case 'auction_started':
              setState((prev) => ({
                ...prev,
                auctionStatus: 'live',
                timeRemaining: data.time_left ?? data.timer ?? data.time_remaining ?? 1800,
              }));
              break;

            case 'timer_tick':
              setState((prev) => ({
                ...prev,
                timeRemaining: data.time_left !== undefined ? data.time_left : (data.timer !== undefined ? data.timer : (data.time_remaining !== undefined ? data.time_remaining : prev.timeRemaining)),
              }));
              break;

            case 'new_bid':
              setState((prev) => {
                const bidAmount = data.current_bid !== undefined 
                  ? Number(data.current_bid)
                  : (data.bid?.amount !== undefined ? Number(data.bid.amount) : (Number(data.amount) || 0));

                const bidderName = String(
                  data.highest_bidder_name 
                  || data.bid?.bidder_name 
                  || data.bidderName 
                  || data.bidder_name 
                  || 'Anonymous'
                );

                const bidderId = String(
                  data.highest_bidder_id 
                  || data.bid?.bidder_id 
                  || data.bidderId 
                  || data.bidder_id 
                  || ''
                );

                const incomingBid: Bid = {
                  bid_id: String(data.bid?.bid_id || data.bid?.id || data.id || 'b_' + Date.now()),
                  product_id: productId,
                  user_id: bidderId,
                  amount: bidAmount,
                  user_name: bidderName,
                  created_at: String(data.bid?.created_at || data.created_at || new Date().toISOString()),
                };

                const exists = prev.bids.some((b) => b.amount === incomingBid.amount && b.user_name === incomingBid.user_name);
                const updatedBids = exists ? prev.bids : [incomingBid, ...prev.bids];
                
                return {
                  ...prev,
                  currentBid: bidAmount,
                  timeRemaining: data.time_left !== undefined ? data.time_left : 1800,
                  bids: updatedBids,
                };
              });
              break;

            case 'auction_ended':
              setState((prev) => ({
                ...prev,
                auctionStatus: 'ended',
                timeRemaining: 0,
                winnerId: data.winner_id || data.highest_bidder_id || data.winnerName || data.winner_name || data.highest_bidder_name,
                winningBid: data.winning_bid || data.amount || data.current_bid || prev.currentBid,
              }));
              break;

            default:
              console.log('[WS] Unknown websocket event:', eventName);
          }
        } catch (err) {
          console.error('[WS] Failed to parse message packet:', err);
        }
      };

      ws.onerror = () => {
        setState((prev) => ({ ...prev, error: 'WebSocket synchronization error. Bids might be delayed.' }));
      };

      ws.onclose = (closeEvent) => {
        setState((prev) => ({ ...prev, isConnected: false }));
        console.warn(`[WS] Connection closed: Code ${closeEvent.code}.`);
        
        if (enabled && reconnectAttempts.current < 10) {
          const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 30000);
          reconnectAttempts.current += 1;
          reconnectTimeoutRef.current = setTimeout(connect, delay) as any;
        }
      };

    } catch (err) {
      console.error('[WS] Failed to instantiate socket channel connection:', err);
      setState((prev) => ({
        ...prev,
        isConnected: false,
        error: 'Connection to live auction socket channel failed.',
      }));
    }
  }, [productId, enabled, token]);

  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setState((prev) => ({ ...prev, isConnected: false }));
  }, []);

  const manualReconnect = useCallback(() => {
    reconnectAttempts.current = 0;
    connect();
  }, [connect]);

  const placeBid = useCallback(async (amount: number) => {
    try {
      setState((prev) => ({ ...prev, error: null }));
      if (statusRef.current !== 'live') {
        throw new Error('Auction is not live');
      }

      const res = await productsApi.placeBid(productId, amount);

      setState((prev) => {
        const optimisticBid: Bid = {
          bid_id: 'b_' + Date.now(),
          product_id: productId,
          user_id: user?.id || '',
          amount,
          user_name: user?.name || 'You',
          created_at: new Date().toISOString(),
        };
        const exists = prev.bids.some((b) => b.amount === amount);
        const updatedBids = exists ? prev.bids : [optimisticBid, ...prev.bids];
        return {
          ...prev,
          currentBid: amount,
          timeRemaining: 1800,
          bids: updatedBids,
        };
      });

      return res;
    } catch (err: any) {
      const rawDetail = err.response?.data?.detail;
      const msg = typeof rawDetail === 'string'
        ? rawDetail
        : (rawDetail?.message || err.response?.data?.message || err.message || 'Failed to place bid.');
      setState((prev) => ({ ...prev, error: msg }));
      const wrapped = new Error(msg) as any;
      wrapped.status = err.response?.status;
      wrapped.data = err.response?.data;
      throw wrapped;
    }
  }, [productId, user]);

  useEffect(() => {
    connect();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [connect]);

  return {
    ...state,
    reconnect: manualReconnect,
    disconnect,
    placeBid,
  };
};

