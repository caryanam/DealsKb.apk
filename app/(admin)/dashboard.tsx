import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import Svg, { Path, Circle, Line } from 'react-native-svg';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, BorderRadius, Shadows } from '../../src/constants/theme';
import { LoadingScreen } from '../../src/components/ui/LoadingScreen';
import { AnimatedAdminOverviewWheel } from '../../src/components/dashboard/AnimatedAdminOverviewWheel';
import { adminApi } from '../../src/api/admin';
import { formatINR } from '../../src/utils/format';
import { useAuthStore } from '../../src/store/authStore';
import { useToastStore } from '../../src/store/toastStore';
import type { AdminAnalytics } from '../../src/types';

export default function AdminDashboardScreen() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const showToast = useToastStore((s) => s.showToast);

  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAnalytics = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await adminApi.getAnalytics();
      setAnalytics(res.data);
    } catch (err) {
      console.error('[Admin Dashboard] Failed to load analytics:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchAnalytics(true);
  };

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out from the Admin Portal?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await logout();
          showToast('Signed out successfully', 'info');
          router.replace('/');
        },
      },
    ]);
  };

  if (loading) return <LoadingScreen message="Loading DealsKB C2C Admin Portal..." />;

  // Data values mapped from backend analytics with sketch fallbacks
  const usersCount = analytics?.total_users ?? 16;
  const buyersCount = analytics?.total_buyers ?? 11;
  const sellersCount = analytics?.total_sellers ?? 3;
  const rejectedCount = analytics?.rejected_listings ?? 0;
  const approvedCount = analytics?.approved_listings ?? 4;
  const pendingCount = analytics?.pending_listings ?? 4;

  const liveAuctionsCount = analytics?.live_auctions ?? 0;
  const completedCount = analytics?.ended_auctions ?? 10;
  const platformGMV = analytics?.gmv ?? 3409599;
  const totalBidsCount = analytics?.total_bids ?? 199;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Top Header Navbar */}
      <View style={styles.headerNavbar}>
        <TouchableOpacity style={styles.headerIconBtn} onPress={() => router.push('/(admin)/products')}>
          <Ionicons name="menu-outline" size={26} color="#1F1A1D" />
        </TouchableOpacity>

        <Text style={styles.portalTitle}>DealsKB C2C Portal</Text>

        <TouchableOpacity style={styles.headerIconBtn} onPress={() => router.push('/notifications')}>
          <Ionicons name="notifications-outline" size={24} color="#1F1A1D" />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#6B1B71']}
          />
        }
      >
        {/* Admin Info Header Card */}
        <View style={styles.adminInfoRow}>
          <View style={styles.adminLeftGroup}>
            <View style={styles.adminAvatar}>
              <Text style={styles.adminAvatarText}>
                {user?.name?.substring(0, 1).toUpperCase() || 'A'}
              </Text>
            </View>
            <View style={styles.adminTextBlock}>
              <Text style={styles.adminName}>{user?.name || 'Admin'}</Text>
              <Text style={styles.adminRole}>Admin</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.8}>
            <Ionicons name="log-out-outline" size={18} color="#1F1A1D" />
            <Text style={styles.logoutBtnText}>Logout</Text>
          </TouchableOpacity>
        </View>

        {/* Review Queue Warning Alert Card */}
        <View style={styles.warningCard}>
          <View style={styles.warningHeaderRow}>
            <Text style={styles.warningTitle}>Review Queue Warning</Text>
            <Ionicons name="alert-circle-outline" size={22} color="#1F1A1D" />
          </View>

          <Text style={styles.warningDesc}>
            There are currently <Text style={styles.warningDescBold}>{pendingCount} product listings</Text> waiting for admin check.
          </Text>

          <TouchableOpacity
            style={styles.startReviewBtn}
            onPress={() => router.push('/(admin)/products')}
            activeOpacity={0.85}
          >
            <Text style={styles.startReviewText}>Start Reviewing</Text>
            <Ionicons name="arrow-forward-outline" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Animated 6-Segment Donut Overview Radial Wheel */}
        <AnimatedAdminOverviewWheel
          analytics={analytics}
          onMetricPress={(metricId) => {
            if (metricId === 'users' || metricId === 'buyers' || metricId === 'sellers') {
              router.push('/(admin)/users');
            } else {
              router.push('/(admin)/products');
            }
          }}
        />

        {/* 4 Bottom Statistic Cards */}
        <View style={styles.statsCardsList}>
          {/* Card 1: Live Auctions */}
          <View style={[styles.sketchStatCard, Shadows.sm]}>
            <View style={styles.sketchStatLeft}>
              <View style={styles.sketchIconBadge}>
                <Ionicons name="hammer-outline" size={22} color="#1F1A1D" />
              </View>
              <Text style={styles.sketchStatTitle}>Live Auctions</Text>
            </View>
            <Text style={styles.sketchStatValue}>{liveAuctionsCount}</Text>
          </View>

          {/* Card 2: Completed */}
          <View style={[styles.sketchStatCard, Shadows.sm]}>
            <View style={styles.sketchStatLeft}>
              <View style={styles.sketchIconBadge}>
                <Ionicons name="ribbon-outline" size={22} color="#1F1A1D" />
              </View>
              <Text style={styles.sketchStatTitle}>Completed</Text>
            </View>
            <Text style={styles.sketchStatValue}>{completedCount}</Text>
          </View>

          {/* Card 3: Platform GMV */}
          <View style={[styles.sketchStatCard, Shadows.sm]}>
            <View style={styles.sketchStatLeft}>
              <View style={styles.sketchIconBadge}>
                <Ionicons name="cash-outline" size={22} color="#1F1A1D" />
              </View>
              <Text style={styles.sketchStatTitle}>Platform GMV</Text>
            </View>
            <Text style={styles.sketchStatValue}>{formatINR(platformGMV)}</Text>
          </View>

          {/* Card 4: Total Bids Placed */}
          <View style={[styles.sketchStatCard, Shadows.sm]}>
            <View style={styles.sketchStatLeft}>
              <View style={styles.sketchIconBadge}>
                <Ionicons name="hammer-outline" size={22} color="#1F1A1D" />
              </View>
              <Text style={styles.sketchStatTitle}>Total Bids Placed</Text>
            </View>
            <Text style={styles.sketchStatValue}>{totalBidsCount}</Text>
          </View>
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FAF6EA' },
  headerNavbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: '#FAF6EA',
    borderBottomWidth: 1,
    borderBottomColor: '#D8CFC1',
  },
  headerIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  portalTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#1F1A1D',
    letterSpacing: -0.5,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  adminInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#1F1A1D',
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  adminLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  adminAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FAF6EA',
    borderWidth: 1.5,
    borderColor: '#1F1A1D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  adminAvatarText: {
    fontSize: FontSizes.body,
    fontWeight: '900',
    color: '#1F1A1D',
  },
  adminTextBlock: {
    justifyContent: 'center',
  },
  adminName: {
    fontSize: FontSizes.body,
    fontWeight: '800',
    color: '#1F1A1D',
  },
  adminRole: {
    fontSize: FontSizes.caption,
    color: '#666666',
    marginTop: 1,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FAF6EA',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: '#1F1A1D',
  },
  logoutBtnText: {
    fontSize: FontSizes.caption,
    fontWeight: '700',
    color: '#1F1A1D',
  },
  warningCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#1F1A1D',
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    gap: Spacing.xs,
  },
  warningHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  warningTitle: {
    fontSize: FontSizes.body,
    fontWeight: '800',
    color: '#1F1A1D',
  },
  warningDesc: {
    fontSize: FontSizes.bodySmall,
    color: '#555555',
    lineHeight: 18,
    marginTop: 2,
  },
  warningDescBold: {
    fontWeight: '800',
    color: '#1F1A1D',
  },
  startReviewBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: '#6B1B71',
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md - 2,
    marginTop: Spacing.sm,
    borderWidth: 1.5,
    borderColor: '#1F1A1D',
  },
  startReviewText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: FontSizes.bodySmall,
  },
  donutContainer: {
    width: '100%',
    height: 280,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
    position: 'relative',
  },
  donutCenterBadge: {
    position: 'absolute',
    width: 106,
    height: 106,
    borderRadius: 53,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#1F1A1D',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  donutCenterText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#1F1A1D',
    letterSpacing: 1,
  },
  segmentBlock: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 15,
  },
  segmentLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#524B46',
    marginTop: 1,
  },
  segmentValue: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '900',
    color: '#1F1A1D',
    lineHeight: 16,
  },
  statsCardsList: {
    gap: Spacing.md,
  },
  sketchStatCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#1F1A1D',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md + 2,
  },
  sketchStatLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  sketchIconBadge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FAF6EA',
    borderWidth: 1.5,
    borderColor: '#1F1A1D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sketchStatTitle: {
    fontSize: FontSizes.bodySmall + 1,
    fontWeight: '800',
    color: '#1F1A1D',
  },
  sketchStatValue: {
    fontSize: FontSizes.body,
    fontWeight: '900',
    color: '#1F1A1D',
  },
});
