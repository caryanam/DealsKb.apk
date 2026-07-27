import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, Modal, Animated, ScrollView, Image, Dimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, BorderRadius, Shadows } from '../../../src/constants/theme';
import { AuctionTimer } from '../../../src/components/product/AuctionTimer';
import { BidItem } from '../../../src/components/product/BidItem';
import { Button } from '../../../src/components/ui/Button';
import { LoadingScreen } from '../../../src/components/ui/LoadingScreen';
import { useWebSocket } from '../../../src/hooks/useWebSocket';
import { productsApi } from '../../../src/api/products';
import { useToastStore } from '../../../src/store/toastStore';
import { useAuthStore } from '../../../src/store/authStore';
import { paymentsApi } from '../../../src/api/payments';
import { chatApi } from '../../../src/api/chat';
import { formatINR } from '../../../src/utils/format';
import { extractErrorMessage, getChatId } from '../../../src/utils/helpers';
import type { Product } from '../../../src/types';

export default function AuctionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const showToast = useToastStore((s) => s.showToast);
  const { user, token } = useAuthStore();
  const [product, setProduct] = useState<Product | null>(null);
  const [passLoading, setPassLoading] = useState(false);

  const buyBiddingPass = async () => {
    const pType = (product?.product_type || product?.category || 'car').toString().toLowerCase();
    const planId = `buyer_${pType}_day`;
    setPassLoading(true);
    try {
      const res = await paymentsApi.createCCAvenuePayment({
        payment_type: 'BUYER_PASS',
        plan_id: planId,
      });
      const d = res.data;
      if (!d?.order_id || !d?.gateway_url || !d?.enc_request) {
        throw new Error('Payment session could not be initialized.');
      }
      router.push({
        pathname: '/payment/checkout',
        params: {
          orderId: d.order_id,
          gatewayUrl: d.gateway_url,
          encRequest: d.enc_request,
          accessCode: d.access_code,
          merchantId: d.merchant_id,
          planName: `${pType.toUpperCase()} Bidding Pass`,
        },
      });
    } catch (err: any) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setPassLoading(false);
    }
  };
  const [loading, setLoading] = useState(true);
  const [bidding, setBidding] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);

  const ws = useWebSocket({ productId: id!, enabled: !!id });

  const contactSeller = async () => {
    setChatLoading(true);
    try {
      const res = await chatApi.getOrCreateByProduct(id!);
      const conversation = res.data;
      const chatId = getChatId(conversation);
      router.push(`/chat/${chatId}`);
    } catch (err: any) {
      const errorMsg = extractErrorMessage(err);
      if (
        errorMsg.includes('accepts') ||
        errorMsg.includes('request') ||
        err.response?.status === 400 ||
        err.response?.status === 403
      ) {
        try {
          await chatApi.createRequest({ product_id: id! });
          showToast('Chat request sent to seller successfully!', 'success');
        } catch (reqErr: any) {
          const reqErrMsg = extractErrorMessage(reqErr);
          if (reqErrMsg.includes('already exists') || reqErrMsg.includes('sent')) {
            showToast('Chat request already sent. Waiting for seller to accept.', 'info');
          } else {
            showToast(reqErrMsg, 'error');
          }
        }
      } else {
        showToast(errorMsg, 'error');
      }
    } finally {
      setChatLoading(false);
    }
  };

  const currentUserId = user?.id || user?.user_id;
  const currentUserName = user?.name;

  const isWinner = 
    !!currentUserId && (
      (ws.winnerId ? ws.winnerId === currentUserId : false) ||
      (ws.bids[0]?.user_id ? ws.bids[0]?.user_id === currentUserId : false) ||
      (product?.winner_id ? product?.winner_id === currentUserId : false) ||
      (currentUserName ? (
        ws.winnerId === currentUserName ||
        ws.bids[0]?.user_name === currentUserName
      ) : false)
    );

  const [showCongrats, setShowCongrats] = useState(false);
  const [congratsShown, setCongratsShown] = useState(false);
  const scaleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (ws.auctionStatus === 'ended' && isWinner && !congratsShown) {
      setShowCongrats(true);
      setCongratsShown(true);
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }).start();
    }
  }, [ws.auctionStatus, isWinner, congratsShown]);

  const closeCongrats = () => {
    Animated.timing(scaleAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => setShowCongrats(false));
  };

  const [myPlans, setMyPlans] = useState<any[]>([]);
  const [photoIndex, setPhotoIndex] = useState(0);
  // Live Bidding states


  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = token
          ? await productsApi.getProduct(id!)
          : await productsApi.getPublicProduct(id!);
        setProduct(res.data);
        if (token) {
          try {
            const myPlansRes = await paymentsApi.getMyPlans();
            setMyPlans(Array.isArray(myPlansRes.data) ? myPlansRes.data : []);
          } catch {}
        }
      } catch {} finally { setLoading(false); }
    };
    fetchProduct();
  }, [id, token]);

  const productType = (product?.product_type || product?.category || '').toString().toLowerCase();
  const hasActivePass = myPlans.some((p) => {
    if (p.active === false) return false;
    const myId = (p.plan_id || p.id || '').toLowerCase();
    const myProductType = (p.product_type || '').toLowerCase();
    return myProductType === productType || myId.includes(productType);
  });

  const getInitials = (name?: string): string => {
    if (!name) return 'B';
    const clean = name.trim();
    if (clean.length === 0) return 'B';
    const parts = clean.split(/\s+/);
    if (parts.length >= 2) {
      const first = parts[0][0] || '';
      const last = parts[parts.length - 1][0] || '';
      return (first + last).toUpperCase();
    }
    return clean[0].toUpperCase();
  };

  const formatTimeRemaining = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const BID_INCREMENTS: Record<string, number> = {
    mobile: 50,
    mobiles: 50,
    laptop: 100,
    laptops: 100,
    bike: 500,
    bikes: 500,
    car: 1000,
    cars: 1000,
  };

  const getCategoryIncrement = () => {
    const category = (product?.product_type || '').toLowerCase().trim();
    return BID_INCREMENTS[category] || 100;
  };

  const curBidForCalc = Number(ws.currentBid) || 0;
  const startingPriceForCalc = Math.ceil(Number(product?.expected_price || 0) * 0.5);
  const incrementForCalc = getCategoryIncrement();
  const nextBid = curBidForCalc > 0 ? curBidForCalc + incrementForCalc : startingPriceForCalc;

  const placeBid = async () => {
    if (user?.role?.toLowerCase() === 'buyer' && !hasActivePass) {
      showToast('Bidding requires an active bidding pass for this category.', 'error');
      return;
    }

    const increment = getCategoryIncrement();
    const curBid = Number(ws.currentBid) || 0;
    const startingPrice = Math.ceil(Number(product?.expected_price || 0) * 0.5);
    const targetBid = curBid > 0 ? curBid + increment : startingPrice;

    if (!targetBid || targetBid <= 0) {
      showToast('Enter a valid bid amount', 'warning');
      return;
    }

    if (curBid === 0) {
      if (targetBid < startingPrice) {
        showToast(`First bid must be at least starting bid of ${formatINR(startingPrice)}`, 'warning');
        return;
      }
    } else {
      if (targetBid < curBid + increment) {
        showToast(`Bid must be at least ${formatINR(increment)} higher than current bid (Minimum: ${formatINR(curBid + increment)})`, 'warning');
        return;
      }
    }

    setBidding(true);
    try {
      await ws.placeBid(targetBid);
      showToast('Bid placed successfully!', 'success');
    } catch (err: any) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setBidding(false);
    }
  };

  if (loading) return <LoadingScreen message="Loading auction..." />;

  const isEnded = ws.auctionStatus === 'ended' || ws.auctionStatus === 'cancelled';
  const isBiddingDisabled = 
    bidding || 
    ws.auctionStatus !== 'live' || 
    ws.timeRemaining <= 0 || 
    product?.is_cancelled;
  const highestBidderId = ws.bids[0]?.user_id || product?.highest_bidder_id;
  const isWinning = !!currentUserId && !!highestBidderId && highestBidderId === currentUserId;
  const showCardDot = ws.bids.length > 0;
  const cardDotColor = isWinning ? '#2E7D32' : '#D32F2F';

  const getButtonTitle = () => {
    if (user?.role?.toLowerCase() === 'buyer' && !hasActivePass) {
      return 'Bidding Pass Required';
    }
    return `Place Bid +${formatINR(incrementForCalc)}`;
  };


  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={28} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{product?.title || 'Auction'}</Text>
        
        {/* Connection status controls */}
        <View style={styles.connectionContainer}>
          <View style={[styles.connDot, { backgroundColor: ws.isConnected ? Colors.success : Colors.error }]} />
          <Text style={styles.connText}>{ws.isConnected ? 'Live' : 'Offline'}</Text>
          {!ws.isConnected && (
            <TouchableOpacity onPress={() => ws.reconnect()} style={styles.reconnectBtn}>
              <Ionicons name="refresh" size={16} color={Colors.primary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.mainContainer}>
        {/* Warning alert message if synchronization error */}
        {ws.error && (
          <View style={styles.errorAlert}>
            <Ionicons name="alert-circle" size={16} color={Colors.error} />
            <Text style={styles.errorAlertText}>{ws.error}</Text>
          </View>
        )}

        {/* 1. Photos Carousel (TALLEST/TOP) */}
        {product && product.photos && product.photos.length > 0 && (
          <View style={styles.carouselContainer}>
            <View style={styles.photosWrapper}>
              <ScrollView 
                horizontal 
                pagingEnabled 
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={(e) => setPhotoIndex(Math.round(e.nativeEvent.contentOffset.x / (width - Spacing.base * 2 - 10)))}
              >
                {product.photos.map((p, i) => (
                  <Image key={`auction-photo-${p}-${i}`} source={{ uri: p }} style={styles.carouselPhoto} resizeMode="cover" />
                ))}
              </ScrollView>
            </View>
            {product.photos.length > 1 && (
              <View style={styles.dots}>
                {product.photos.map((_, i) => (
                  <View key={`gallery-dot-${i}`} style={[styles.dot, i === photoIndex && styles.dotActive]} />
                ))}
              </View>
            )}
          </View>
        )}

        {/* 2. Product Details Compact Card */}
        {product && (
          <View style={styles.detailsCardCompact}>
            <Text style={styles.productTitleCompact} numberOfLines={1}>{product.title}</Text>
            <View style={styles.detailsSubrow}>
              <Text style={styles.detailTextCompact}>{product.brand} • {product.model} • Condition: {product.condition || 'Good'}</Text>
            </View>
          </View>
        )}

        {/* 3. Row containing Timer & Current Bid Side-by-Side */}
        <View style={styles.sideBySideRow}>
          {/* Live Timer Card */}
          <View style={[styles.timerCardHalf, Shadows.base]}>
            <View style={styles.timerHeaderHalf}>
              <View style={styles.liveDot} />
              <Text style={styles.timerLabelHalf}>LIVE AUCTION</Text>
            </View>
            <View style={styles.timerClockContainerHalf}>
              <Text style={styles.timerClockTextHalf}>{formatTimeRemaining(ws.timeRemaining)}</Text>
            </View>
            <Text style={styles.timerFooterHalf}>Time Remaining</Text>
          </View>

          {/* Current Bid Card */}
          <View style={[styles.currentBidCardHalf, Shadows.base]}>
            <Text style={styles.bidLabelHalf}>CURRENT BID</Text>
            <Text style={styles.bidAmountHalf}>{formatINR(ws.currentBid || product?.current_bid || 0)}</Text>
            <Text style={styles.bidFooterHalf} numberOfLines={1}>
              {ws.bids[0]?.user_name || product?.highest_bidder_name
                ? `Highest: ${ws.bids[0]?.user_name || product?.highest_bidder_name}`
                : 'No bids yet'}
            </Text>
          </View>
        </View>
      </View>

      {/* Bid Input and Quick Increments */}
      {!isEnded && (
        <View style={[styles.bidBarContainer, Shadows.lg]}>
          <Button
            title={user?.role?.toLowerCase() === 'buyer' && !hasActivePass ? 'Buy Premium Pass' : getButtonTitle()}
            onPress={user?.role?.toLowerCase() === 'buyer' && !hasActivePass ? buyBiddingPass : placeBid}
            loading={user?.role?.toLowerCase() === 'buyer' && !hasActivePass ? passLoading : bidding}
            disabled={user?.role?.toLowerCase() === 'buyer' && !hasActivePass ? passLoading : isBiddingDisabled}
            size="lg"
            fullWidth
          />
        </View>
      )}

      {isEnded && (ws.winnerId || ws.bids[0]?.user_name) && (
        <View style={[styles.endedCard, Shadows.base]}>
          <Ionicons name="trophy" size={32} color={Colors.accent} />
          <Text style={styles.endedTitle}>Auction Ended!</Text>
          <Text style={styles.endedBid}>Winner: {ws.winnerId || ws.bids[0]?.user_name}</Text>
          <Text style={styles.endedBidAmount}>Winning Bid: {formatINR(ws.winningBid || ws.currentBid)}</Text>
        </View>
      )}

      {/* Congratulations Modal */}
      <Modal
        visible={showCongrats}
        transparent
        animationType="fade"
        onRequestClose={closeCongrats}
      >
        <View style={styles.modalOverlay}>
          <Animated.View style={[styles.modalCard, { transform: [{ scale: scaleAnim }] }, Shadows.lg]}>
            <View style={styles.trophyContainer}>
              <Ionicons name="trophy" size={54} color={Colors.accent} />
              <Ionicons name="sparkles" size={24} color="#F59E0B" style={styles.sparkle1} />
              <Ionicons name="sparkles" size={20} color="#FBBF24" style={styles.sparkle2} />
            </View>
            
            <Text style={styles.congratsHeading}>Congratulations!</Text>
            <Text style={styles.congratsSubheading}>You won the auction for</Text>
            <Text style={styles.productTitleText}>{product?.title}</Text>
            
            <View style={styles.winningBidRow}>
              <Text style={styles.winningBidLabel}>Winning Bid:</Text>
              <Text style={styles.winningBidVal}>{formatINR(ws.winningBid || ws.currentBid)}</Text>
            </View>

            <View style={styles.modalButtons}>
              <Button
                title="Contact Seller"
                onPress={() => {
                  closeCongrats();
                  contactSeller();
                }}
                loading={chatLoading}
                size="md"
                style={styles.modalContactBtn}
                icon={<Ionicons name="chatbubble-outline" size={18} color={Colors.textInverse} />}
              />
              <TouchableOpacity style={styles.modalCloseBtn} onPress={closeCongrats}>
                <Text style={styles.modalCloseText}>View Details</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', padding: Spacing.base, gap: Spacing.md },
  headerTitle: { flex: 1, fontSize: FontSizes.h4, fontWeight: '700', color: Colors.text },
  connectionContainer: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  connDot: { width: 10, height: 10, borderRadius: 5 },
  connText: { fontSize: FontSizes.caption, fontWeight: '600', color: Colors.textSecondary },
  reconnectBtn: { padding: Spacing.xs },
  errorAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.errorLight,
    padding: Spacing.sm,
    marginHorizontal: Spacing.base,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.sm,
  },
  errorAlertText: { fontSize: FontSizes.caption, color: Colors.error, fontWeight: '600', flex: 1 },
  passBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryLight,
    padding: Spacing.md,
    marginHorizontal: Spacing.base,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.sm,
    gap: Spacing.sm,
  },
  passIcon: { marginRight: Spacing.xs },
  passTextContainer: { flex: 1 },
  passTitle: { fontSize: FontSizes.bodySmall, fontWeight: '700', color: Colors.primaryDark },
  passTitleActive: { color: '#15803D' },
  passSubtitle: { fontSize: FontSizes.caption, color: Colors.textSecondary, marginTop: 2 },
  passBannerActive: {
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: '#86EFAC',
  },
  exploreBtn: { backgroundColor: Colors.primary, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.sm },
  exploreText: { color: Colors.textInverse, fontSize: FontSizes.caption, fontWeight: '700' },
  currentBidCard: {
    margin: Spacing.base, backgroundColor: Colors.card, borderRadius: BorderRadius.md,
    padding: Spacing.lg, alignItems: 'center', borderWidth: 1, borderColor: Colors.borderLight,
  },
  currentBidLabel: { fontSize: FontSizes.caption, color: Colors.textSecondary },
  currentBidAmount: { fontSize: 36, fontWeight: '800', color: Colors.primary, marginVertical: 4 },
  highestBidderText: { fontSize: FontSizes.bodySmall, color: Colors.textSecondary },
  highestBidderName: { fontWeight: '700', color: Colors.text },
  highestBidderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  cardDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  bidCount: { fontSize: FontSizes.caption, color: Colors.textTertiary, marginTop: 2 },
  scrollContent: {
    paddingBottom: Spacing.xl,
  },
  bidListContainer: {
    paddingHorizontal: Spacing.base,
    gap: Spacing.sm,
  },
  noBids: { textAlign: 'center', padding: Spacing.xxl, color: Colors.textTertiary, fontSize: FontSizes.body },
  bidBarContainer: {
    padding: Spacing.base, backgroundColor: Colors.surface,
    borderTopWidth: 1, borderTopColor: Colors.borderLight, gap: Spacing.sm,
  },
  quickIncrementsRow: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.sm },
  quickIncBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: Colors.primaryLight, paddingVertical: Spacing.sm, borderRadius: BorderRadius.sm,
    borderWidth: 1, borderColor: Colors.primary + '30',
  },
  quickIncBtnDisabled: { opacity: 0.5 },
  quickIncText: { fontSize: FontSizes.caption, fontWeight: '700', color: Colors.primary },
  bidBar: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  bidInputContainer: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.borderLight, borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
  },
  rupee: { fontSize: FontSizes.h4, fontWeight: '700', color: Colors.text },
  bidInput: { flex: 1, paddingVertical: Spacing.md, paddingLeft: Spacing.sm, fontSize: FontSizes.body, color: Colors.text },
  endedCard: {
    margin: Spacing.base, backgroundColor: Colors.warningLight, borderRadius: BorderRadius.md,
    padding: Spacing.xl, alignItems: 'center', gap: Spacing.sm,
  },
  endedTitle: { fontSize: FontSizes.h3, fontWeight: '700', color: Colors.text },
  endedBid: { fontSize: FontSizes.body, fontWeight: '600', color: Colors.text, textAlign: 'center' },
  endedBidAmount: { fontSize: FontSizes.h4, fontWeight: '700', color: Colors.accent },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  modalCard: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    width: '90%',
    borderWidth: 1.5,
    borderColor: Colors.accent,
    gap: Spacing.md,
  },
  trophyContainer: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  sparkle1: { position: 'absolute', top: 5, right: 5 },
  sparkle2: { position: 'absolute', bottom: 5, left: 5 },
  congratsHeading: { fontSize: FontSizes.h2, fontWeight: '800', color: '#D97706', textAlign: 'center' },
  congratsSubheading: { fontSize: FontSizes.bodySmall, color: Colors.textSecondary, textAlign: 'center' },
  productTitleText: { fontSize: FontSizes.h3, fontWeight: '700', color: Colors.text, textAlign: 'center', marginTop: -Spacing.xs },
  winningBidRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.borderLight,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginVertical: Spacing.xs,
  },
  winningBidLabel: { fontSize: FontSizes.bodySmall, color: Colors.textSecondary },
  winningBidVal: { fontSize: FontSizes.body, fontWeight: '800', color: Colors.primary },
  modalButtons: { alignSelf: 'stretch', gap: Spacing.sm, marginTop: Spacing.xs },
  modalContactBtn: { backgroundColor: '#6B1B71', borderColor: '#6B1B71' },
  modalCloseBtn: { paddingVertical: Spacing.sm, alignItems: 'center' },
  modalCloseText: { fontSize: FontSizes.bodySmall, color: Colors.textSecondary, fontWeight: '600' },
  mainContainer: {
    flex: 1,
    paddingHorizontal: Spacing.base,
    gap: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  carouselContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#1F1A1D',
    overflow: 'hidden',
    padding: 3,
    height: 230,
  },
  photosWrapper: {
    borderRadius: 21,
    overflow: 'hidden',
    backgroundColor: Colors.borderLight,
    height: 220,
  },
  carouselPhoto: {
    width: width - Spacing.base * 2 - 10,
    height: 220,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 4,
    position: 'absolute',
    bottom: 8,
    alignSelf: 'center',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  dotActive: {
    backgroundColor: '#FFFFFF',
    width: 14,
  },
  detailsCardCompact: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: Spacing.lg,
    borderWidth: 2,
    borderColor: '#1F1A1D',
    alignItems: 'center',
    gap: 2,
  },
  productTitleCompact: {
    fontSize: FontSizes.body,
    fontWeight: '800',
    color: Colors.text,
    textAlign: 'center',
  },
  detailsSubrow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailTextCompact: {
    fontSize: FontSizes.caption,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  sideBySideRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    height: 165,
  },
  timerCardHalf: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#1F1A1D',
    padding: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timerHeaderHalf: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
  },
  timerLabelHalf: {
    fontSize: 9,
    fontWeight: '800',
    color: Colors.primary,
    letterSpacing: 0.5,
  },
  timerClockContainerHalf: {
    backgroundColor: Colors.primary,
    paddingVertical: 4,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.sm,
    marginVertical: 2,
  },
  timerClockTextHalf: {
    fontSize: FontSizes.h3,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  timerFooterHalf: {
    fontSize: 9,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  currentBidCardHalf: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#1F1A1D',
    padding: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bidLabelHalf: {
    fontSize: 9,
    fontWeight: '800',
    color: Colors.textSecondary,
    letterSpacing: 0.5,
  },
  bidAmountHalf: {
    fontSize: FontSizes.h2,
    fontWeight: '900',
    color: Colors.primary,
  },
  bidFooterHalf: {
    fontSize: 9,
    color: Colors.textSecondary,
    fontWeight: '600',
    textAlign: 'center',
  },
});

