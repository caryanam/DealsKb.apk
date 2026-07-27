import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, BorderRadius } from '../../src/constants/theme';
import { ChatListItem } from '../../src/components/chat/ChatListItem';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { LoadingScreen } from '../../src/components/ui/LoadingScreen';
import { Button } from '../../src/components/ui/Button';
import { chatApi } from '../../src/api/chat';
import { useAuthStore } from '../../src/store/authStore';
import { useToastStore } from '../../src/store/toastStore';
import { extractErrorMessage, getChatId, getRequestId, getProductTitle, normalizeRole } from '../../src/utils/helpers';
import { formatRelativeTime } from '../../src/utils/format';
import type { ChatConversation, ChatRequest } from '../../src/types';

export default function ChatListScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const showToast = useToastStore((s) => s.showToast);
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [requests, setRequests] = useState<ChatRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<'chats' | 'requests'>('chats');
  const [respondingId, setRespondingId] = useState<string | null>(null);

  const fetch = async () => {
    try {
      const role = normalizeRole(user?.role);
      const isSeller = role === 'seller' || role === 'dealer';
      const [convRes, reqRes] = await Promise.all([
        chatApi.getConversations(),
        isSeller ? chatApi.getSellerRequests() : chatApi.getBuyerRequests(),
      ]);
      setConversations(Array.isArray(convRes.data) ? convRes.data : []);
      setRequests(Array.isArray(reqRes.data) ? reqRes.data : []);
    } catch {} finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { fetch(); }, []);

  const respond = async (id: string, action: 'accepted' | 'rejected') => {
    if (!id) return;
    setRespondingId(id);
    try {
      await chatApi.respondToRequest(id, { action });
      showToast(`Request ${action} successfully`, 'success');
      await fetch();
    } catch (err: any) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setRespondingId(null);
    }
  };

  if (loading) return <LoadingScreen />;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Text style={styles.title}>Chats</Text>
      <View style={styles.tabs}>
        <Button title={`Messages (${conversations.length})`} onPress={() => setTab('chats')} variant={tab === 'chats' ? 'primary' : 'outline'} size="sm" fullWidth={false} />
        <Button title={`Requests (${requests.length})`} onPress={() => setTab('requests')} variant={tab === 'requests' ? 'primary' : 'outline'} size="sm" fullWidth={false} />
      </View>

      {tab === 'chats' ? (
        <FlatList
          data={conversations}
          keyExtractor={(item, index) => {
            const id = getChatId(item);
            return id ? String(id) : `fallback-${index}`;
          }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetch(); }} colors={[Colors.primary]} />}
          ListEmptyComponent={<EmptyState icon="chatbubbles-outline" title="No Conversations" message="Start chatting about products!" />}
          renderItem={({ item }) => {
            const chatId = getChatId(item);
            const isSeller = normalizeRole(user?.role) === 'seller' || normalizeRole(user?.role) === 'dealer';
            const resolvedPartnerName = item.other_user_name || item.buyer_name || item.seller_name || item.other_user?.name || item.other_user?.username || item.user_name;
            const partnerDisplay = resolvedPartnerName 
              ? `${isSeller ? 'Buyer' : 'Seller'}: ${resolvedPartnerName}`
              : (isSeller ? 'Buyer' : 'Seller');
            return (
              <ChatListItem
                name={getProductTitle(item) || 'Product Chat'}
                lastMessage={item.last_message || item.last_message_text}
                lastMessageAt={item.last_message_at}
                unreadCount={item.unread_count}
                productTitle={`👤 ${partnerDisplay}`}
                onPress={() => {
                  if (chatId) router.push(`/chat/${chatId}`);
                }}
              />
            );
          }}
        />
      ) : (
        <FlatList
          data={requests}
          keyExtractor={(item, index) => {
            const id = getRequestId(item);
            return id ? String(id) : `fallback-${index}`;
          }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetch(); }} colors={[Colors.primary]} />}
          ListEmptyComponent={<EmptyState icon="mail-outline" title="No Requests" message="No pending chat requests" />}
          renderItem={({ item }) => {
            const reqId = getRequestId(item);
            const rawStatus = (item.status || 'PENDING').toString();
            const statusLower = rawStatus.toLowerCase();
            const isPending = statusLower === 'pending';
            const isAccepted = statusLower === 'accepted';
            const isRejected = statusLower === 'rejected';
            const prodTitle = getProductTitle(item);
            const displayProduct = prodTitle || (item.product_id ? `Product #${String(item.product_id).substring(0, 8)}` : 'Product Inquiry');

            return (
              <View style={styles.requestCard}>
                <View style={styles.reqHeaderRow}>
                  <View style={styles.userInfo}>
                    <Text style={styles.reqName}>
                      {normalizeRole(user?.role) === 'seller' || normalizeRole(user?.role) === 'dealer'
                        ? (item.buyer_name || item.user_name || 'Buyer')
                        : (item.seller_name || 'Seller')}
                    </Text>
                    <Text style={styles.reqProduct}>📦 {displayProduct}</Text>
                  </View>
                  <View style={[
                    styles.statusBadge,
                    isPending && styles.statusPending,
                    isAccepted && styles.statusAccepted,
                    isRejected && styles.statusRejected,
                  ]}>
                    <Text style={[
                      styles.statusBadgeText,
                      isPending && styles.statusPendingText,
                      isAccepted && styles.statusAcceptedText,
                      isRejected && styles.statusRejectedText,
                    ]}>
                      {rawStatus.toUpperCase()}
                    </Text>
                  </View>
                </View>

                {item.created_at && (
                  <Text style={styles.reqTime}>{formatRelativeTime(item.created_at)}</Text>
                )}

                {isPending && (
                  <View style={styles.reqActions}>
                    <TouchableOpacity
                      style={[styles.actionBtn, styles.acceptBtn, respondingId === reqId && styles.btnDisabled]}
                      onPress={() => respond(reqId, 'accepted')}
                      disabled={respondingId === reqId}
                    >
                      <Ionicons name="checkmark-circle-outline" size={18} color="#FFFFFF" />
                      <Text style={styles.btnText}>Accept</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.actionBtn, styles.rejectBtn, respondingId === reqId && styles.btnDisabled]}
                      onPress={() => respond(reqId, 'rejected')}
                      disabled={respondingId === reqId}
                    >
                      <Ionicons name="close-circle-outline" size={18} color="#FFFFFF" />
                      <Text style={styles.btnText}>Reject</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  title: { fontSize: FontSizes.h2, fontWeight: '700', color: Colors.text, padding: Spacing.xl, paddingBottom: Spacing.sm },
  tabs: { flexDirection: 'row', gap: Spacing.sm, paddingHorizontal: Spacing.xl, paddingBottom: Spacing.md },
  requestCard: {
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.base,
    marginVertical: Spacing.xs,
    padding: Spacing.base,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    gap: Spacing.xs,
  },
  reqHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  userInfo: { flex: 1, paddingRight: Spacing.sm },
  reqName: { fontSize: FontSizes.body, fontWeight: '700', color: Colors.text },
  reqProduct: { fontSize: FontSizes.bodySmall, color: Colors.textSecondary, marginTop: 2 },
  reqTime: { fontSize: FontSizes.caption, color: Colors.textTertiary, marginTop: 2 },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.borderLight,
  },
  statusPending: { backgroundColor: '#FEF3C7' },
  statusAccepted: { backgroundColor: '#DCFCE7' },
  statusRejected: { backgroundColor: '#FEE2E2' },
  statusBadgeText: { fontSize: FontSizes.tiny, fontWeight: '700', color: Colors.textSecondary },
  statusPendingText: { color: '#D97706' },
  statusAcceptedText: { color: '#15803D' },
  statusRejectedText: { color: '#B91C1C' },
  reqActions: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.sm },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: BorderRadius.base,
    gap: Spacing.xs,
  },
  acceptBtn: { backgroundColor: '#22C55E' },
  rejectBtn: { backgroundColor: '#EF4444' },
  btnDisabled: { opacity: 0.5 },
  btnText: { color: '#FFFFFF', fontWeight: '600', fontSize: FontSizes.bodySmall },
});

