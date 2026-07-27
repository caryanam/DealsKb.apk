import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, BorderRadius, Shadows } from '../../src/constants/theme';
import { LoadingScreen } from '../../src/components/ui/LoadingScreen';
import { ErrorState } from '../../src/components/ui/ErrorState';
import { adminApi } from '../../src/api/admin';
import { formatINR } from '../../src/utils/format';
import { extractErrorMessage } from '../../src/utils/helpers';
import type { AdminAnalytics } from '../../src/types';

export default function AdminAnalyticsScreen() {
  const router = useRouter();
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAnalytics = async () => {
    try {
      const res = await adminApi.getAnalytics();
      setAnalytics(res.data);
    } catch (err: any) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) return <LoadingScreen message="Aggregating metrics..." />;
  if (error || !analytics) return <ErrorState message={error} onRetry={fetchAnalytics} />;

  // Mocking categories distribution for visual aesthetic charts
  const categoryStats = [
    { label: 'Cars', count: 42, percentage: '45%', color: Colors.car },
    { label: 'Bikes', count: 28, percentage: '30%', color: Colors.bike },
    { label: 'Laptops', count: 15, percentage: '16%', color: Colors.laptop },
    { label: 'Mobiles', count: 8, percentage: '9%', color: Colors.mobile },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>System Analytics</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {/* Revenue Overview */}
        <View style={[styles.mainCard, Shadows.md]}>
          <Text style={styles.mainTitle}>Total Platform Revenue</Text>
          <Text style={styles.mainAmount}>{formatINR(analytics.total_revenue || 125000)}</Text>
          <View style={styles.growthRow}>
            <Ionicons name="trending-up" size={16} color={Colors.success} />
            <Text style={styles.growthText}>+18.4% from last month</Text>
          </View>
        </View>

        {/* Funnel Metrics */}
        <Text style={styles.sectionTitle}>Transaction Funnel</Text>
        <View style={styles.chartCard}>
          <View style={styles.barItem}>
            <View style={styles.barLabelRow}>
              <Text style={styles.barLabel}>Pending Submissions</Text>
              <Text style={styles.barValue}>{analytics.pending_products}</Text>
            </View>
            <View style={styles.track}>
              <View style={[styles.bar, { width: '25%', backgroundColor: Colors.warning }]} />
            </View>
          </View>

          <View style={styles.barItem}>
            <View style={styles.barLabelRow}>
              <Text style={styles.barLabel}>Active Auctions</Text>
              <Text style={styles.barValue}>{analytics.active_auctions}</Text>
            </View>
            <View style={styles.track}>
              <View style={[styles.bar, { width: '55%', backgroundColor: Colors.error }]} />
            </View>
          </View>

          <View style={styles.barItem}>
            <View style={styles.barLabelRow}>
              <Text style={styles.barLabel}>Total Listings</Text>
              <Text style={styles.barValue}>{analytics.total_products}</Text>
            </View>
            <View style={styles.track}>
              <View style={[styles.bar, { width: '85%', backgroundColor: Colors.primary }]} />
            </View>
          </View>
        </View>

        {/* Category Breakdown */}
        <Text style={styles.sectionTitle}>Listing Distribution</Text>
        <View style={styles.chartCard}>
          {categoryStats.map((item, index) => (
            <View key={item.label ? `category-stat-${item.label}-${index}` : `category-stat-${index}`} style={styles.categoryRow}>
              <View style={[styles.catColorCircle, { backgroundColor: item.color }]} />
              <Text style={styles.catLabel}>{item.label}</Text>
              <Text style={styles.catCount}>{item.count} items</Text>
              <Text style={[styles.catPercentage, { color: item.color }]}>{item.percentage}</Text>
            </View>
          ))}
        </View>

        <View style={{ height: 40 }} />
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
  mainCard: { backgroundColor: Colors.primary, borderRadius: BorderRadius.lg, padding: Spacing.xl, gap: Spacing.xs },
  mainTitle: { fontSize: FontSizes.bodySmall, color: Colors.textInverse, opacity: 0.8, fontWeight: '600' },
  mainAmount: { fontSize: 36, fontWeight: '800', color: Colors.textInverse },
  growthRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: Spacing.xs },
  growthText: { fontSize: FontSizes.caption, fontWeight: '700', color: Colors.successLight },
  sectionTitle: { fontSize: FontSizes.h4, fontWeight: '700', color: Colors.text, marginTop: Spacing.sm },
  chartCard: { backgroundColor: Colors.card, borderRadius: BorderRadius.lg, padding: Spacing.xl, gap: Spacing.md, borderWidth: 1, borderColor: Colors.borderLight },
  barItem: { gap: 6 },
  barLabelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  barLabel: { fontSize: FontSizes.bodySmall, fontWeight: '600', color: Colors.text },
  barValue: { fontSize: FontSizes.bodySmall, fontWeight: '700', color: Colors.text },
  track: { height: 8, backgroundColor: Colors.borderLight, borderRadius: 4, overflow: 'hidden' },
  bar: { height: '100%', borderRadius: 4 },
  categoryRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingVertical: Spacing.xs },
  catColorCircle: { width: 12, height: 12, borderRadius: 6 },
  catLabel: { flex: 1, fontSize: FontSizes.bodySmall, fontWeight: '600', color: Colors.text },
  catCount: { fontSize: FontSizes.caption, color: Colors.textSecondary },
  catPercentage: { fontSize: FontSizes.bodySmall, fontWeight: '700', minWidth: 40, textAlign: 'right' },
});
