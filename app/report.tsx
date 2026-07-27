import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, BorderRadius } from '../src/constants/theme';
import { Button } from '../src/components/ui/Button';
import { Input } from '../src/components/ui/Input';
import { reportsApi } from '../src/api/reports';
import { useToastStore } from '../src/store/toastStore';
import { extractErrorMessage } from '../src/utils/helpers';
import { REPORT_TYPES, REPORT_TYPE_LABELS } from '../src/constants/config';

export default function ReportScreen() {
  const router = useRouter();
  const { product_id } = useLocalSearchParams<{ product_id?: string }>();
  const showToast = useToastStore((s) => s.showToast);
  const [reportType, setReportType] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!reportType) { showToast('Select a report type', 'warning'); return; }
    if (reason.length < 10) { showToast('Reason must be at least 10 characters', 'warning'); return; }
    setLoading(true);
    try {
      await reportsApi.create({ report_type: reportType, reason, product_id: product_id || undefined });
      showToast('Report submitted', 'success');
      router.back();
    } catch (err: any) { showToast(extractErrorMessage(err), 'error'); } finally { setLoading(false); }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-back" size={24} color={Colors.text} /></TouchableOpacity>
        <Text style={styles.headerTitle}>Submit Report</Text>
        <View style={{ width: 24 }} />
      </View>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.label}>Report Type</Text>
        <View style={styles.types}>
          {REPORT_TYPES.map((t, index) => (
            <TouchableOpacity key={`${t}-${index}`} style={[styles.typeChip, reportType === t && styles.typeChipActive]} onPress={() => setReportType(t)}>
              <Text style={[styles.typeChipText, reportType === t && styles.typeChipTextActive]}>{REPORT_TYPE_LABELS[t]}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Input label="Reason" placeholder="Describe the issue (min 10 chars)" multiline numberOfLines={5} value={reason} onChangeText={setReason} />
        <Button title="Submit Report" onPress={submit} loading={loading} size="lg" variant="danger" />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.base },
  headerTitle: { fontSize: FontSizes.h4, fontWeight: '700', color: Colors.text },
  container: { padding: Spacing.xl },
  label: { fontSize: FontSizes.bodySmall, fontWeight: '600', color: Colors.text, marginBottom: Spacing.sm },
  types: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.lg },
  typeChip: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, backgroundColor: Colors.borderLight },
  typeChipActive: { backgroundColor: Colors.error },
  typeChipText: { fontSize: FontSizes.caption, fontWeight: '600', color: Colors.textSecondary },
  typeChipTextActive: { color: Colors.textInverse },
});
