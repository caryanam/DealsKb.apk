import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList, TouchableOpacity, RefreshControl, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, BorderRadius, Shadows } from '../../src/constants/theme';
import { ProductCard } from '../../src/components/product/ProductCard';
import { LoadingScreen } from '../../src/components/ui/LoadingScreen';
import { useAuthStore } from '../../src/store/authStore';
import { productsApi } from '../../src/api/products';
import { PRODUCT_TYPES, CATEGORY_LABELS, CATEGORY_ICONS } from '../../src/constants/config';
import { getCategoryColor, getProductId } from '../../src/utils/helpers';
import type { Product } from '../../src/types';

const getCategorySketch = (type: string) => {
  const normalized = String(type || '').toLowerCase();
  if (normalized.includes('car')) return require('../../assets/category_car_sketch.png');
  if (normalized.includes('bike')) return require('../../assets/category_bike_sketch.png');
  if (normalized.includes('laptop')) return require('../../assets/category_laptop_sketch.png');
  if (normalized.includes('mobile') || normalized.includes('phone')) return require('../../assets/category_mobile_sketch.png');
  return require('../../assets/category_car_sketch.png');
};

export default function BuyerHomeScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [liveProducts, setLiveProducts] = useState<Product[]>([]);
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [liveRes, recentRes] = await Promise.all([
        productsApi.getPublicProducts({ status_filter: 'live' }),
        productsApi.getPublicProducts({ status_filter: 'approved' }),
      ]);
      const rawLive = Array.isArray(liveRes.data) ? liveRes.data : [];
      const uniqueLive = Array.from(new Map(rawLive.map(item => [String(item.product_id ?? item.id ?? ''), item])).values());
      setLiveProducts(uniqueLive);

      const rawRecent = Array.isArray(recentRes.data) ? recentRes.data : [];
      const uniqueRecent = Array.from(new Map(rawRecent.map(item => [String(item.product_id ?? item.id ?? ''), item])).values());
      setRecentProducts(uniqueRecent);
    } catch {
      // Silently handle
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const onRefresh = () => { setRefreshing(true); fetchData(); };

  if (loading) return <LoadingScreen message="Loading dashboard..." />;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />}
      >
        {/* Top Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello, {user?.name?.split(' ')[0] || 'Buyer'} 👋</Text>
            <Text style={styles.subGreeting}>Find amazing deals today</Text>
          </View>
          <TouchableOpacity style={styles.chatBtn} onPress={() => router.push('/chat/')}>
            <Ionicons name="chatbubbles-outline" size={24} color={Colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Pencil Sketch Hero Banner */}
        <View style={styles.sketchHeroCard}>
          <Text style={styles.heroSubTagline}>— एक नवीन पहाट | एक नई शुरुआत —</Text>
          <Text style={styles.heroTitle}>
            Buy More.{'\n'}
            <Text style={styles.heroTitleHighlight}>Sell More.{'\n'}</Text>
            Own More.
          </Text>
          <Text style={styles.heroDescription}>
            DealsKB is built on <Text style={styles.heroBrandText}>Khareedo Becho</Text> a trusted buy/sell platform where sellers list with confidence and buyers win the best deals on Cars, Bikes, Mobiles & Laptops.
          </Text>
          <View style={styles.heroButtonsRow}>
            <TouchableOpacity style={styles.heroPrimaryBtn} onPress={() => router.push('/(buyer)/explore')}>
              <Text style={styles.heroPrimaryBtnText}>Explore</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.heroSecondaryBtn} onPress={() => router.push('/(buyer)/explore')}>
              <Text style={styles.heroSecondaryBtnText}>How It Works</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.planBannerCard}>
            <View style={styles.planBannerHeader}>
              <Ionicons name="shield-checkmark" size={18} color="#6B1B71" />
              <Text style={styles.planBannerTitle}>Bidding Passes & Plans</Text>
            </View>
            <Text style={styles.planBannerText}>
              Unlock unlimited live bidding passes for Cars, Bikes, Mobiles & Laptops. Place unlimited bids for 24 hours.
            </Text>
            <TouchableOpacity style={styles.planBannerBtn} onPress={() => router.push('/payment/plans')}>
              <Text style={styles.planBannerBtnText}>Explore Plans</Text>
              <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Category Quick Access */}
        <View style={styles.categories}>
          {PRODUCT_TYPES.map((type, index) => (
            <TouchableOpacity
              key={type ? `product-type-${type}-${index}` : `product-type-${index}`}
              style={styles.categoryItem}
              onPress={() => router.push({ pathname: '/(buyer)/explore', params: { type } })}
            >
              <View style={[styles.categoryIcon, { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: Colors.border, padding: 4, width: 60, height: 60, borderRadius: 16 }]}>
                <Image
                  source={getCategorySketch(type)}
                  style={{ width: 44, height: 44 }}
                  resizeMode="contain"
                />
              </View>
              <Text style={styles.categoryLabel}>{CATEGORY_LABELS[type]}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Live Auctions */}
        {liveProducts.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.liveHeader}>
                <View style={styles.liveDot} />
                <Text style={styles.sectionTitle}>Live Auctions</Text>
              </View>
              <TouchableOpacity onPress={() => router.push('/(buyer)/explore')}>
                <Text style={styles.seeAll}>See All</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              horizontal
              data={liveProducts.slice(0, 6)}
              keyExtractor={(item, index) => {
                const id = getProductId(item);
                return id ? String(id) : `fallback-${index}`;
              }}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
              renderItem={({ item }) => {
                const productId = getProductId(item);
                return (
                  <View style={styles.horizontalCard}>
                    <ProductCard product={item} onPress={() => {
                      if (productId) router.push(`/product/${productId}`);
                    }} />
                  </View>
                );
              }}
            />
          </View>
        )}

        {/* 4-Metrics Stats Grid matching Web Dashboard */}
        <View style={styles.metricsGrid}>
          <TouchableOpacity style={[styles.metricCard, Shadows.sm]} onPress={() => router.push('/(buyer)/explore')}>
            <View style={[styles.metricIconBox, { backgroundColor: '#F5ECDD' }]}>
              <Ionicons name="bag-handle-outline" size={22} color="#6B1B71" />
            </View>
            <View style={styles.metricTextContainer}>
              <Text style={styles.metricLabel}>Listings</Text>
              <Text style={[styles.metricVal, { color: '#6B1B71' }]}>{recentProducts.length + liveProducts.length}</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.metricCard, Shadows.sm]} onPress={() => router.push('/(buyer)/explore')}>
            <View style={[styles.metricIconBox, { backgroundColor: '#FEF2F2' }]}>
              <Ionicons name="flash-outline" size={22} color="#EF4444" />
            </View>
            <View style={styles.metricTextContainer}>
              <Text style={styles.metricLabel}>Live Bidding</Text>
              <Text style={[styles.metricVal, { color: '#EF4444' }]}>{liveProducts.length}</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.metricCard, Shadows.sm]} onPress={() => router.push('/my-bids')}>
            <View style={[styles.metricIconBox, { backgroundColor: '#FFFBEB' }]}>
              <Ionicons name="time-outline" size={22} color="#B2772D" />
            </View>
            <View style={styles.metricTextContainer}>
              <Text style={styles.metricLabel}>My Bids</Text>
              <Text style={[styles.metricVal, { color: '#B2772D' }]}>Active</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.metricCard, Shadows.sm]} onPress={() => router.push('/my-wins')}>
            <View style={[styles.metricIconBox, { backgroundColor: '#ECFDF5' }]}>
              <Ionicons name="trophy-outline" size={22} color="#2D8F6F" />
            </View>
            <View style={styles.metricTextContainer}>
              <Text style={styles.metricLabel}>Auctions Won</Text>
              <Text style={[styles.metricVal, { color: '#2D8F6F' }]}>Wins</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Live Bidding Guide Card matching Web Dashboard */}
        <View style={styles.guideCard}>
          <Text style={styles.guideTitle}>Live Bidding Guide</Text>
          <Text style={styles.guideText}>
            Welcome to DealsKB live auction bidding. Our auctions run with a <Text style={{ fontWeight: '700', color: Colors.text }}>30-minute countdown timer</Text>. If a bid is placed within the live timer, the clock extends to allow competing bids to occur.
          </Text>
          <View style={styles.tipBox}>
            <Text style={styles.tipText}>
              <Text style={{ fontWeight: '700', color: '#6B1B71' }}>Quick tip: </Text>
              Ensure you are logged in and have stable connectivity during the 30-minute live auction windows to ensure bids submit correctly.
            </Text>
          </View>
        </View>

        {/* Recent Products */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Listings</Text>
            <TouchableOpacity onPress={() => router.push('/(buyer)/explore')}>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.recentGrid}>
            {recentProducts.slice(0, 4).map((item, index) => {
              const productId = getProductId(item);
              return (
                <View key={productId || `recent-${index}`} style={styles.gridCardWrapper}>
                  <ProductCard 
                    product={item} 
                    onPress={() => {
                      if (productId) router.push(`/product/${productId}`);
                    }} 
                    compact={true}
                  />
                </View>
              );
            })}
          </View>
        </View>
        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: Spacing.xl, paddingBottom: Spacing.base,
  },
  greeting: { fontSize: FontSizes.h2, fontWeight: '800', color: Colors.text },
  subGreeting: { fontSize: FontSizes.bodySmall, color: Colors.textSecondary, marginTop: 2 },
  chatBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.primaryLight, justifyContent: 'center', alignItems: 'center',
  },
  sketchHeroCard: {
    marginHorizontal: Spacing.xl,
    marginTop: Spacing.xs,
    marginBottom: Spacing.md,
    backgroundColor: '#FAF7F2',
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: '#E6E0D6',
  },
  heroSubTagline: {
    fontSize: FontSizes.caption,
    fontWeight: '700',
    color: '#6B1B71',
    marginBottom: Spacing.xs,
  },
  heroTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#1F1A1D',
    lineHeight: 32,
    letterSpacing: -0.5,
    marginBottom: Spacing.xs,
  },
  heroTitleHighlight: {
    color: '#6B1B71',
  },
  heroDescription: {
    fontSize: FontSizes.bodySmall,
    color: '#524B46',
    lineHeight: 18,
    marginBottom: Spacing.md,
  },
  heroBrandText: {
    fontWeight: '700',
    color: '#6B1B71',
  },
  heroButtonsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  heroPrimaryBtn: {
    backgroundColor: '#6B1B71',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm + 2,
    borderRadius: BorderRadius.md,
  },
  heroPrimaryBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: FontSizes.bodySmall,
  },
  heroSecondaryBtn: {
    backgroundColor: '#FAF7F2',
    borderWidth: 1.5,
    borderColor: '#1F1A1D',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm + 2,
    borderRadius: BorderRadius.md,
  },
  heroSecondaryBtnText: {
    color: '#1F1A1D',
    fontWeight: '700',
    fontSize: FontSizes.bodySmall,
  },
  sketchImageContainer: {
    width: '100%',
    height: 160,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#DCD4C8',
    marginTop: Spacing.xs,
  },
  sketchImage: {
    width: '100%',
    height: '100%',
  },
  categories: {
    flexDirection: 'row', justifyContent: 'space-around',
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.md,
  },
  categoryItem: { alignItems: 'center', gap: Spacing.xs },
  categoryIcon: {
    width: 56, height: 56, borderRadius: 16,
    justifyContent: 'center', alignItems: 'center',
  },
  categoryLabel: { fontSize: FontSizes.caption, fontWeight: '600', color: Colors.text },
  section: { marginTop: Spacing.lg },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.xl, marginBottom: Spacing.md,
  },
  liveHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.error },
  sectionTitle: { fontSize: FontSizes.h4, fontWeight: '700', color: Colors.text },
  seeAll: { fontSize: FontSizes.bodySmall, fontWeight: '600', color: Colors.primary },
  horizontalList: { paddingHorizontal: Spacing.base, gap: Spacing.md },
  horizontalCard: { width: 220 },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    paddingHorizontal: Spacing.xl,
    marginTop: Spacing.md,
  },
  metricCard: {
    width: '47%',
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  metricIconBox: {
    width: 42,
    height: 42,
    borderRadius: BorderRadius.sm + 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  metricTextContainer: {
    flex: 1,
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
  },
  metricVal: {
    fontSize: FontSizes.body,
    fontWeight: '800',
    marginTop: 2,
  },
  guideCard: {
    marginHorizontal: Spacing.xl,
    marginTop: Spacing.lg,
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.sm,
  },
  guideTitle: {
    fontSize: FontSizes.h4,
    fontWeight: '700',
    color: Colors.text,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    paddingBottom: Spacing.xs,
  },
  guideText: {
    fontSize: FontSizes.bodySmall,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  tipBox: {
    padding: Spacing.md,
    backgroundColor: '#F5ECDD',
    borderRadius: BorderRadius.sm,
    borderLeftWidth: 4,
    borderLeftColor: '#6B1B71',
    marginTop: Spacing.xs,
  },
  tipText: {
    fontSize: FontSizes.bodySmall - 1,
    color: Colors.text,
    lineHeight: 18,
  },
  recentItem: { paddingHorizontal: Spacing.xl, marginBottom: Spacing.md },
  recentGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.xl,
    justifyContent: 'space-between',
  },
  gridCardWrapper: {
    width: '48%',
    marginBottom: Spacing.md,
  },
  planBannerCard: {
    backgroundColor: '#F5ECDD',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginTop: Spacing.md,
    borderWidth: 1,
    borderColor: '#E6E0D6',
    gap: Spacing.xs,
  },
  planBannerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  planBannerTitle: {
    fontSize: FontSizes.body,
    fontWeight: '800',
    color: '#6B1B71',
  },
  planBannerText: {
    fontSize: FontSizes.bodySmall - 1,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  planBannerBtn: {
    backgroundColor: '#6B1B71',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
    marginTop: Spacing.xs,
  },
  planBannerBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: FontSizes.bodySmall,
  },
});

