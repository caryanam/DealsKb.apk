import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, BorderRadius } from '../../src/constants/theme';
import { Card } from '../../src/components/ui/Card';
import { StatusChip } from '../../src/components/ui/StatusChip';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { LoadingScreen } from '../../src/components/ui/LoadingScreen';
import { adminApi } from '../../src/api/admin';
import { formatRelativeTime } from '../../src/utils/format';
import { getReportId } from '../../src/utils/helpers';
import { REPORT_TYPE_LABELS } from '../../src/constants/config';
import type { Report } from '../../src/types';

export default function AdminReportsScreen() {
  const router = useRouter();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetch = async () => {
    try {
      const res = await adminApi.getReports();
      setReports(Array.isArray(res.data) ? res.data : []);
    } catch {} finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { fetch(); }, []);
  if (loading) return <LoadingScreen />;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Text style={styles.title}>Reports</Text>
      <FlatList
        data={reports}
        keyExtractor={(item, index) => {
          const id = getReportId(item);
          return id ? String(id) : `fallback-${index}`;
        }}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetch(); }} colors={[Colors.primary]} />}
        ListEmptyComponent={<EmptyState icon="flag-outline" title="No Reports" />}
        renderItem={({ item }) => {
          const reportId = getReportId(item);
          return (
            <Card style={styles.card} onPress={() => {
              if (reportId) router.push(`/admin/report/${reportId}`);
            }}>
              <View style={styles.row}>
                <Ionicons name="flag" size={18} color={Colors.error} />
                <Text style={styles.reportType}>{REPORT_TYPE_LABELS[item.report_type as keyof typeof REPORT_TYPE_LABELS] || item.report_type}</Text>
                {item.status && <StatusChip status={item.status} />}
              </View>
              <Text style={styles.reason} numberOfLines={2}>{item.reason}</Text>
              <Text style={styles.time}>{formatRelativeTime(item.created_at)}</Text>
            </Card>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  title: { fontSize: FontSizes.h2, fontWeight: '700', color: Colors.text, padding: Spacing.xl, paddingBottom: Spacing.sm },
  list: { padding: Spacing.base, gap: Spacing.sm, paddingBottom: 100 },
  card: { gap: Spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  reportType: { flex: 1, fontSize: FontSizes.body, fontWeight: '700', color: Colors.text },
  reason: { fontSize: FontSizes.bodySmall, color: Colors.textSecondary },
  time: { fontSize: FontSizes.caption, color: Colors.textTertiary },
});
