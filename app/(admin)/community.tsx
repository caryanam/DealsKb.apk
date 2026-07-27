import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, FontSizes } from '../../src/constants/theme';
import { Button } from '../../src/components/ui/Button';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { LoadingScreen } from '../../src/components/ui/LoadingScreen';
import { adminApi } from '../../src/api/admin';
import { useToastStore } from '../../src/store/toastStore';
import { extractErrorMessage } from '../../src/utils/helpers';
import type { CommunityRequest } from '../../src/types';

const TABS = ['pending', 'active', 'all'];

export default function AdminCommunityScreen() {
  const showToast = useToastStore((s) => s.showToast);
  const [requests, setRequests] = useState<CommunityRequest[]>([]);
  const [tab, setTab] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updating, setUpdating] = useState(false);

  const fetch = async () => {
    try {
      const res = await adminApi.getCommunityRequests();
      const raw = (res.data as any)?.data ?? res.data;
      const parsedReqs = Array.isArray(raw)
        ? raw
        : Array.isArray(raw?.items)
          ? raw.items
          : [];
      setRequests(parsedReqs);
    } catch {} finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { setLoading(true); fetch(); }, []);

  const handleUpdateStatus = async (id: string, status: string) => {
    if (updating) return;
    setUpdating(true);
    try {
      await adminApi.updateCommunityRequestStatus(id, status);
      showToast(`Request ${status === 'active' ? 'approved' : status}!`, 'success');
      await fetch();
    } catch (err: any) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <LoadingScreen />;

  const filtered = tab === 'all'
    ? requests
    : requests.filter((r) => String(r.status || '').toLowerCase() === tab);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Text style={styles.title}>Community Requests</Text>
      <View style={styles.tabs}>
        {TABS.map((t, index) => (
          <TouchableOpacity key={`admin-community-tab-${t}-${index}`} style={[styles.tab, tab === t && styles.tabActive]} onPress={() => setTab(t)}>
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
              {t === 'pending' ? 'Pending' : t === 'active' ? 'Active' : 'All'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item, index) => {
          const id =
            item.id ??
            item.product_id ??
            item.notif_id ??
            item.chat_id ??
            item.message_id ??
            item.user_id ??
            item.type ??
            null;
          return id != null ? String(id) : `fallback-${index}`;
        }}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetch(); }} colors={[Colors.primary]} />}
        ListEmptyComponent={<EmptyState icon="chatbubbles-outline" title="No Requests" />}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardType}>{item.product_type?.toUpperCase()}</Text>
              <View style={[styles.statusBadge, { backgroundColor: item.status === 'active' ? '#dcfce7' : item.status === 'pending' ? '#fef9c3' : '#fee2e2' }]}>
                <Text style={[styles.statusText, { color: item.status === 'active' ? '#166534' : item.status === 'pending' ? '#854d0e' : '#991b1b' }]}>
                  {item.status}
                </Text>
              </View>
            </View>
            <Text style={styles.cardTitle}>{item.brand} {item.model}</Text>
            {item.description ? <Text style={styles.cardDesc}>{item.description}</Text> : null}
            <Text style={styles.cardInfo}>Budget: ₹{item.budget_min || 0} - ₹{item.budget_max || 0}</Text>
            <Text style={styles.cardInfo}>Condition: {item.condition_preference || 'N/A'}</Text>
            <Text style={styles.cardInfo}>Interested: {item.interested_count || 0}</Text>

            {item.status === 'pending' && (
              <View style={styles.actions}>
                <Button title="Approve" onPress={() => handleUpdateStatus(item.id, 'active')} variant="secondary" size="sm" fullWidth={false} disabled={updating} />
                <Button title="Reject" onPress={() => handleUpdateStatus(item.id, 'rejected')} variant="danger" size="sm" fullWidth={false} disabled={updating} />
              </View>
            )}
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  title: { fontSize: FontSizes.h2, fontWeight: '700', color: Colors.text, padding: Spacing.xl, paddingBottom: Spacing.sm },
  tabs: { flexDirection: 'row', paddingHorizontal: Spacing.base, gap: Spacing.sm, paddingBottom: Spacing.md },
  tab: { paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm, borderRadius: 20, backgroundColor: Colors.borderLight },
  tabActive: { backgroundColor: Colors.primary },
  tabText: { fontSize: FontSizes.bodySmall, fontWeight: '600', color: Colors.textSecondary },
  tabTextActive: { color: Colors.textInverse },
  list: { padding: Spacing.base, gap: Spacing.md, paddingBottom: 100 },
  card: { padding: Spacing.base, backgroundColor: Colors.surface, borderRadius: 8, borderWidth: 1, borderColor: Colors.borderLight, gap: Spacing.xs },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardType: { fontSize: FontSizes.caption, fontWeight: '700', color: Colors.primary },
  statusBadge: { paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: 12 },
  statusText: { fontSize: 10, fontWeight: '700' },
  cardTitle: { fontSize: FontSizes.body, fontWeight: '700', color: Colors.text, marginVertical: 2 },
  cardDesc: { fontSize: FontSizes.bodySmall, color: Colors.textSecondary, marginBottom: Spacing.xs },
  cardInfo: { fontSize: FontSizes.caption, color: Colors.textTertiary },
  actions: { flexDirection: 'row', gap: Spacing.sm, justifyContent: 'flex-end', marginTop: Spacing.sm },
});
