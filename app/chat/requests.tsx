import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, BorderRadius } from '../../src/constants/theme';
import { Card } from '../../src/components/ui/Card';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { LoadingScreen } from '../../src/components/ui/LoadingScreen';
import { chatApi } from '../../src/api/chat';
import { useAuthStore } from '../../src/store/authStore';
import { useToastStore } from '../../src/store/toastStore';
import { extractErrorMessage, getRequestId, getProductTitle, normalizeRole } from '../../src/utils/helpers';
import { formatRelativeTime } from '../../src/utils/format';
import type { ChatRequest } from '../../src/types';

export default function ChatRequestsScreen() {
  const user = useAuthStore((s) => s.user);
  const showToast = useToastStore((s) => s.showToast);
  const [requests, setRequests] = useState<ChatRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [respondingId, setRespondingId] = useState<string | null>(null);

  const fetch = async () => {
    try {
      const role = normalizeRole(user?.role);
      const isSeller = role === 'seller' || role === 'dealer';
      const res = isSeller ? await chatApi.getSellerRequests() : await chatApi.getBuyerRequests();
      setRequests(Array.isArray(res.data) ? res.data : []);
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
      <Text style={styles.title}>Chat Requests</Text>
      <FlatList
        data={requests}
        keyExtractor={(item, index) => {
          const id = getRequestId(item);
          return id ? String(id) : `fallback-${index}`;
        }}
        contentContainerStyle={styles.list}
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
            <Card style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.userInfo}>
                  <Text style={styles.cardName}>
                    {normalizeRole(user?.role) === 'seller' || normalizeRole(user?.role) === 'dealer'
                      ? (item.buyer_name || item.user_name || 'Buyer')
                      : (item.seller_name || 'Seller')}
                  </Text>
                  <Text style={styles.cardProduct}>📦 {displayProduct}</Text>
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
                <Text style={styles.cardTime}>{formatRelativeTime(item.created_at)}</Text>
              )}

              {isPending && (
                <View style={styles.actions}>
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
            </Card>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  title: { fontSize: FontSizes.h2, fontWeight: '700', color: Colors.text, padding: Spacing.xl },
  list: { padding: Spacing.base, gap: Spacing.md, paddingBottom: 100 },
  card: { gap: Spacing.xs, padding: Spacing.base },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  userInfo: { flex: 1, paddingRight: Spacing.sm },
  cardName: { fontSize: FontSizes.body, fontWeight: '700', color: Colors.text },
  cardProduct: { fontSize: FontSizes.bodySmall, color: Colors.textSecondary, marginTop: 2 },
  cardTime: { fontSize: FontSizes.caption, color: Colors.textTertiary, marginTop: 2 },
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
  actions: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.sm },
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

