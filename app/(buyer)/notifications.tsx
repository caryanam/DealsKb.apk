import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, BorderRadius } from '../../src/constants/theme';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { LoadingScreen } from '../../src/components/ui/LoadingScreen';
import { notificationsApi } from '../../src/api/notifications';
import { formatRelativeTime } from '../../src/utils/format';
import { useToastStore } from '../../src/store/toastStore';
import type { Notification } from '../../src/types';

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const showToast = useToastStore((s) => s.showToast);

  const fetch = async () => {
    try {
      const res = await notificationsApi.getAll();
      setNotifications(Array.isArray(res.data) ? res.data : []);
    } catch {} finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { fetch(); }, []);

  const getNotifId = (item: Notification): string => {
    const notifId = item.notif_id ?? item.id;
    return notifId != null ? String(notifId) : '';
  };

  const markRead = async (notifId: string) => {
    if (!notifId) return;
    try {
      await notificationsApi.markRead(notifId);
      setNotifications((prev) =>
        prev.map((n) => (getNotifId(n) === notifId ? { ...n, is_read: true } : n))
      );
    } catch {}
  };

  const deleteNotif = async (notifId: string) => {
    if (!notifId) return;
    try {
      await notificationsApi.deleteOne(notifId);
      setNotifications((prev) =>
        prev.filter((n) => getNotifId(n) !== notifId)
      );
      showToast('Notification deleted', 'info');
    } catch {}
  };

  const clearAll = async () => {
    try {
      await notificationsApi.clearAll();
      setNotifications([]);
      showToast('All notifications cleared', 'info');
    } catch {}
  };

  if (loading) return <LoadingScreen />;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Notifications</Text>
        {notifications.length > 0 && (
          <TouchableOpacity onPress={clearAll}>
            <Text style={styles.clearAll}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>
      <FlatList
        data={notifications}
        keyExtractor={(item, index) => {
          const id = item.notif_id ?? item.id;
          return id != null ? String(id) : `fallback-${index}`;
        }}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetch(); }} colors={[Colors.primary]} />}
        ListEmptyComponent={<EmptyState icon="notifications-off-outline" title="No Notifications" message="You're all caught up!" />}
        renderItem={({ item }) => {
          const notifId = getNotifId(item);
          return (
            <TouchableOpacity
              style={[styles.notifItem, !item.is_read && styles.notifUnread]}
              onPress={() => markRead(notifId)}
              onLongPress={() => deleteNotif(notifId)}
            >
              <View style={[styles.notifDot, { backgroundColor: item.is_read ? 'transparent' : Colors.primary }]} />
              <View style={styles.notifContent}>
                <Text style={[styles.notifTitle, !item.is_read && styles.notifTitleUnread]}>{item.title}</Text>
                <Text style={styles.notifMessage} numberOfLines={2}>{item.message}</Text>
                <Text style={styles.notifTime}>{formatRelativeTime(item.created_at)}</Text>
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.xl },
  title: { fontSize: FontSizes.h2, fontWeight: '700', color: Colors.text },
  clearAll: { fontSize: FontSizes.bodySmall, color: Colors.error, fontWeight: '600' },
  list: { paddingBottom: 100 },
  notifItem: { flexDirection: 'row', padding: Spacing.base, borderBottomWidth: 1, borderBottomColor: Colors.borderLight, gap: Spacing.sm },
  notifUnread: { backgroundColor: Colors.primaryLight },
  notifDot: { width: 8, height: 8, borderRadius: 4, marginTop: 6 },
  notifContent: { flex: 1 },
  notifTitle: { fontSize: FontSizes.body, fontWeight: '500', color: Colors.text, marginBottom: 2 },
  notifTitleUnread: { fontWeight: '700' },
  notifMessage: { fontSize: FontSizes.bodySmall, color: Colors.textSecondary, marginBottom: 4 },
  notifTime: { fontSize: FontSizes.caption, color: Colors.textTertiary },
});
