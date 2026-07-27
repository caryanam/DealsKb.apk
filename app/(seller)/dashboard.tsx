import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, BorderRadius, Shadows } from '../../src/constants/theme';
import { LoadingScreen } from '../../src/components/ui/LoadingScreen';
import { AnimatedDashboardStatsMenu } from '../../src/components/dashboard/AnimatedDashboardStatsMenu';
import { useAuthStore } from '../../src/store/authStore';
import { productsApi } from '../../src/api/products';
import type { Product } from '../../src/types';

export default function SellerDashboardScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchProducts = async () => {
    try {
      const res = await productsApi.getMyProducts({ mine: true });
      const raw = (res.data as any)?.data ?? res.data;
      const parsedProducts = Array.isArray(raw)
        ? raw
        : Array.isArray(raw?.items)
          ? raw.items
          : [];
      setProducts(parsedProducts);
    } catch {
      // Silently catch
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  if (loading) return <LoadingScreen message="Loading seller dashboard..." />;

  const stats = {
    total: products.length,
    pending: products.filter((p) => String(p.status || '').toLowerCase() === 'pending').length,
    approved: products.filter((p) => String(p.status || '').toLowerCase() === 'approved').length,
    live: products.filter((p) => String(p.status || '').toLowerCase() === 'live').length,
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Pencil Sketch Header Navbar */}
      <View style={styles.headerNavbar}>
        <TouchableOpacity style={styles.headerIconBtn} onPress={() => router.push('/(seller)/listings')}>
          <Ionicons name="menu-outline" size={26} color="#1F1A1D" />
        </TouchableOpacity>

        <View style={styles.logoGroup}>
          <Image
            source={require('../../assets/icon.png')}
            style={styles.logoImg}
            resizeMode="contain"
          />
          <Text style={styles.logoTitle}>
            Deals<Text style={{ color: Colors.primary }}>KB</Text>
          </Text>
        </View>

        <TouchableOpacity style={styles.headerIconBtn} onPress={() => router.push('/(seller)/profile')}>
          <Ionicons name="notifications-outline" size={24} color="#1F1A1D" />
          <View style={styles.notifBadgeDot} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchProducts();
            }}
            colors={[Colors.primary]}
          />
        }
      >
        {/* Title & Greeting Banner */}
        <View style={styles.greetingHeader}>
          <Text style={styles.dashboardTitle}>Seller Dashboard</Text>
          <Text style={styles.welcomeText}>Welcome, {user?.name || 'Seller'}</Text>
          <View style={styles.flourishDivider}>
            <View style={styles.flourishLine} />
            <View style={styles.flourishDot} />
            <View style={styles.flourishLine} />
          </View>
        </View>

        {/* Animated Expandable Radial Menu */}
        <AnimatedDashboardStatsMenu
          stats={stats}
          onSelectStat={() => router.push('/(seller)/listings')}
        />

        {/* Action Buttons Section */}
        <View style={styles.actionsSection}>
          {/* Card 1: Add New Listing */}
          <TouchableOpacity
            style={[styles.sketchActionCard, Shadows.sm]}
            onPress={() => router.push('/product-form')}
            activeOpacity={0.8}
          >
            <View style={styles.actionIconBadge}>
              <View style={styles.actionIconBadgeInner}>
                <Ionicons name="add-outline" size={24} color="#1F1A1D" />
              </View>
            </View>
            <View style={styles.actionTextBlock}>
              <Text style={styles.actionTitle}>Add New Listing</Text>
              <Text style={styles.actionSubtitle}>Create a new product listing</Text>
            </View>
            <Ionicons name="chevron-forward-outline" size={22} color="#1F1A1D" />
          </TouchableOpacity>

          {/* Card 2: View Listings */}
          <TouchableOpacity
            style={[styles.sketchActionCard, Shadows.sm]}
            onPress={() => router.push('/(seller)/listings')}
            activeOpacity={0.8}
          >
            <View style={styles.actionIconBadge}>
              <View style={styles.actionIconBadgeInner}>
                <Ionicons name="eye-outline" size={22} color="#1F1A1D" />
              </View>
            </View>
            <View style={styles.actionTextBlock}>
              <Text style={styles.actionTitle}>View Listings</Text>
              <Text style={styles.actionSubtitle}>Manage and view listings</Text>
            </View>
            <Ionicons name="chevron-forward-outline" size={22} color="#1F1A1D" />
          </TouchableOpacity>
        </View>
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
  logoGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  logoImg: {
    width: 32,
    height: 32,
  },
  logoTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#1F1A1D',
    letterSpacing: -0.5,
  },
  notifBadgeDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#EF4444',
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  greetingHeader: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  dashboardTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#1F1A1D',
    letterSpacing: -0.5,
  },
  welcomeText: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '600',
    color: '#524B46',
    marginTop: 2,
  },
  flourishDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: Spacing.xs,
  },
  flourishLine: {
    width: 30,
    height: 1.5,
    backgroundColor: '#1F1A1D',
  },
  flourishDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#1F1A1D',
  },
  orbitalContainer: {
    height: 250,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
    position: 'relative',
  },
  centralHub: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: '#FAF6EA',
    borderWidth: 2,
    borderColor: '#1F1A1D',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    padding: 3,
  },
  centralHubInner: {
    width: '100%',
    height: '100%',
    borderRadius: 34,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#1F1A1D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  spokeTopLeft: {
    position: 'absolute',
    top: 55,
    left: 75,
    width: 60,
    height: 2,
    backgroundColor: '#1F1A1D',
    transform: [{ rotate: '40deg' }],
  },
  spokeTopRight: {
    position: 'absolute',
    top: 55,
    right: 75,
    width: 60,
    height: 2,
    backgroundColor: '#1F1A1D',
    transform: [{ rotate: '-40deg' }],
  },
  spokeBottomLeft: {
    position: 'absolute',
    bottom: 55,
    left: 75,
    width: 60,
    height: 2,
    backgroundColor: '#1F1A1D',
    transform: [{ rotate: '-40deg' }],
  },
  spokeBottomRight: {
    position: 'absolute',
    bottom: 55,
    right: 75,
    width: 60,
    height: 2,
    backgroundColor: '#1F1A1D',
    transform: [{ rotate: '40deg' }],
  },
  nodeCard: {
    position: 'absolute',
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: '#FAF6EA',
    borderWidth: 2,
    borderColor: '#1F1A1D',
    padding: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nodeTopLeft: {
    top: 5,
    left: 20,
  },
  nodeTopRight: {
    top: 5,
    right: 20,
  },
  nodeBottomLeft: {
    bottom: 5,
    left: 20,
  },
  nodeBottomRight: {
    bottom: 5,
    right: 20,
  },
  nodeInnerCircle: {
    width: '100%',
    height: '100%',
    borderRadius: 38,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#1F1A1D',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 1,
  },
  nodeValue: {
    fontSize: FontSizes.body,
    fontWeight: '900',
    color: '#1F1A1D',
    lineHeight: 18,
  },
  nodeLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#524B46',
  },
  actionsSection: {
    gap: Spacing.md,
  },
  sketchActionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#1F1A1D',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md + 2,
    gap: Spacing.md,
  },
  actionIconBadge: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#FAF6EA',
    borderWidth: 1.5,
    borderColor: '#1F1A1D',
    padding: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionIconBadgeInner: {
    width: '100%',
    height: '100%',
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#1F1A1D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionTextBlock: {
    flex: 1,
  },
  actionTitle: {
    fontSize: FontSizes.body,
    fontWeight: '800',
    color: '#1F1A1D',
  },
  actionSubtitle: {
    fontSize: FontSizes.caption,
    color: '#666666',
    marginTop: 2,
  },
});
