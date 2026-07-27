import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, BorderRadius, Shadows } from '../../../src/constants/theme';
import { Button } from '../../../src/components/ui/Button';
import { StatusChip } from '../../../src/components/ui/StatusChip';
import { LoadingScreen } from '../../../src/components/ui/LoadingScreen';
import { ErrorState } from '../../../src/components/ui/ErrorState';
import { adminApi } from '../../../src/api/admin';
import { formatDate } from '../../../src/utils/format';
import { extractErrorMessage, getReportId } from '../../../src/utils/helpers';
import { REPORT_TYPE_LABELS } from '../../../src/constants/config';
import type { Report } from '../../../src/types';

export default function AdminReportDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);

  const fetchReport = async () => {
    if (!id || id === 'undefined') {
      setError('Report not found');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.getReport(id);
      if (res?.data) {
        setReport(res.data);
      } else {
        throw new Error('Report not found');
      }
    } catch (err: any) {
      try {
        const listRes = await adminApi.getReports();
        const list = Array.isArray(listRes.data) ? listRes.data : [];
        const match = list.find((r: any) => getReportId(r) === String(id));
        if (match) {
          setReport(match);
          setError('');
        } else {
          setError(extractErrorMessage(err) || 'Report not found');
        }
      } catch (fallbackErr: any) {
        setError(extractErrorMessage(err) || 'Report not found');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [id]);

  const updateStatus = async (status: string) => {
    setUpdating(true);
    try {
      await adminApi.updateReportStatus(id!, status);
      Alert.alert('Success', `Report status updated to ${status}`);
      fetchReport();
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err));
    } finally {
      setUpdating(false);
    }
  };

  const takeAction = async (actionType: 'warn_user' | 'suspend_user' | 'remove_listing' | 'dismiss') => {
    setUpdating(true);
    try {
      await adminApi.takeReportAction(id!, {
        action: actionType,
        notes: `Admin took action: ${actionType.replace('_', ' ')}`,
      });
      Alert.alert('Success', `Action "${actionType.replace('_', ' ')}" executed successfully.`);
      fetchReport();
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err));
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <LoadingScreen message="Loading report details..." />;
  if (error || !report) return <ErrorState message={error} onRetry={fetchReport} />;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Report Details</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        <View style={[styles.reportCard, Shadows.base]}>
          <View style={styles.row}>
            <Ionicons name="flag" size={28} color={Colors.error} />
            <Text style={styles.reportType}>
              {REPORT_TYPE_LABELS[report.report_type as keyof typeof REPORT_TYPE_LABELS] || report.report_type}
            </Text>
          </View>
          <View style={styles.statusRow}>
            <Text style={styles.label}>Status:</Text>
            {report.status && <StatusChip status={report.status} size="md" />}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Reason / Description</Text>
          <View style={styles.textCard}>
            <Text style={styles.reasonText}>{report.reason || 'No description provided.'}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Details</Text>
          <View style={styles.detailsList}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Report ID</Text>
              <Text style={styles.detailValue}>{report.id}</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Reporter User ID</Text>
              <Text style={styles.detailValue}>{report.reporter_id}</Text>
            </View>
            {report.product_id && (
              <TouchableOpacity
                style={[styles.detailItem, styles.linkItem]}
                onPress={() => router.push(`/product/${report.product_id}`)}
              >
                <Text style={styles.detailLabel}>Product Link</Text>
                <Text style={styles.linkValue}>View Product →</Text>
              </TouchableOpacity>
            )}
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Submitted On</Text>
              <Text style={styles.detailValue}>{formatDate(report.created_at)}</Text>
            </View>
          </View>
        </View>

        {/* Actions */}
        {report.status !== 'resolved' && (
          <View style={styles.actions}>
            <Text style={styles.sectionTitle}>Admin Actions</Text>
            <View style={styles.actionGrid}>
              <Button
                title="Resolve Report"
                onPress={() => updateStatus('resolved')}
                loading={updating}
                size="md"
                variant="secondary"
              />
              <Button
                title="Dismiss Report"
                onPress={() => takeAction('dismiss')}
                loading={updating}
                size="md"
                variant="ghost"
              />
              <Button
                title="Remove Product"
                onPress={() => takeAction('remove_listing')}
                loading={updating}
                size="md"
                variant="danger"
              />
              <Button
                title="Warn User"
                onPress={() => takeAction('warn_user')}
                loading={updating}
                size="md"
                variant="outline"
              />
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.base, borderBottomWidth: 1, borderBottomColor: Colors.borderLight },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: FontSizes.h4, fontWeight: '700', color: Colors.text },
  container: { padding: Spacing.xl, gap: Spacing.lg },
  reportCard: { backgroundColor: Colors.card, borderRadius: BorderRadius.lg, padding: Spacing.xl, gap: Spacing.md, borderWidth: 1, borderColor: Colors.borderLight },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  reportType: { fontSize: FontSizes.h3, fontWeight: '700', color: Colors.text, flex: 1 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  label: { fontSize: FontSizes.bodySmall, color: Colors.textSecondary, fontWeight: '500' },
  section: { gap: Spacing.sm },
  sectionTitle: { fontSize: FontSizes.h4, fontWeight: '700', color: Colors.text, marginBottom: Spacing.xs },
  textCard: { backgroundColor: Colors.card, borderRadius: BorderRadius.md, padding: Spacing.base, borderWidth: 1, borderColor: Colors.borderLight },
  reasonText: { fontSize: FontSizes.body, color: Colors.text, lineHeight: 22 },
  detailsList: { backgroundColor: Colors.card, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.borderLight, overflow: 'hidden' },
  detailItem: { flexDirection: 'row', justifyContent: 'space-between', padding: Spacing.base, borderBottomWidth: 1, borderBottomColor: Colors.borderLight },
  linkItem: { backgroundColor: Colors.primaryLight + '10' },
  detailLabel: { fontSize: FontSizes.bodySmall, color: Colors.textSecondary },
  detailValue: { fontSize: FontSizes.bodySmall, fontWeight: '600', color: Colors.text },
  linkValue: { fontSize: FontSizes.bodySmall, fontWeight: '700', color: Colors.primary },
  actions: { gap: Spacing.md, paddingBottom: 40 },
  actionGrid: { gap: Spacing.sm },
});
