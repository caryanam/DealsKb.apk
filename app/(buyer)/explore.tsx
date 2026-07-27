import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, BorderRadius, Shadows } from '../../src/constants/theme';
import { SearchBar } from '../../src/components/ui/SearchBar';
import { CategoryTabs } from '../../src/components/product/CategoryTabs';
import { ProductGrid } from '../../src/components/product/ProductGrid';
import { productsApi } from '../../src/api/products';
import { getProductId } from '../../src/utils/helpers';
import type { Product } from '../../src/types';

const STATUS_FILTERS = [
  { id: 'live_or_upcoming', label: 'Live & Upcoming' },
  { id: 'live', label: 'Live Auctions' },
  { id: 'approved', label: 'Upcoming' },
  { id: 'all', label: 'All Items' },
];

export default function ExploreScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ type?: string; status?: string }>();
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState<string | null>(params.type || null);
  const [selectedStatus, setSelectedStatus] = useState<string>(params.status || 'live_or_upcoming');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Sync selectedType and selectedStatus when route params change (e.g., from Home screen category buttons)
  useEffect(() => {
    if (params.type !== undefined) {
      setSelectedType(params.type || null);
    }
  }, [params.type]);

  useEffect(() => {
    if (params.status !== undefined) {
      setSelectedStatus(params.status || 'live_or_upcoming');
    }
  }, [params.status]);


  const fetchProducts = useCallback(async () => {
    try {
      const res = await productsApi.getPublicProducts({
        product_type: selectedType || undefined,
        status_filter: selectedStatus !== 'all' ? selectedStatus : undefined,
      });
      let data = Array.isArray(res.data) ? res.data : [];
      if (search) {
        const q = search.toLowerCase();
        data = data.filter((p) =>
          p.title?.toLowerCase().includes(q) ||
          p.brand?.toLowerCase().includes(q) ||
          p.model?.toLowerCase().includes(q)
        );
      }
      const uniqueProducts = Array.from(new Map(data.map(item => [String(item.product_id ?? item.id ?? ''), item])).values());
      setProducts(uniqueProducts);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedType, selectedStatus, search]);

  useEffect(() => { setLoading(true); fetchProducts(); }, [fetchProducts]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.searchContainer}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search marketplace..." />
      </View>

      {/* Bidding Pass / Plan Banner matching Web Marketplace */}
      <View style={styles.bannerCard}>
        <View style={styles.bannerLeft}>
          <Ionicons name="shield-checkmark-outline" size={24} color={Colors.primary} />
          <View style={styles.bannerTextCol}>
            <Text style={styles.bannerTitle}>Start your unlimited bidding experience with us.</Text>
            <Text style={styles.bannerSubTitle}>Choose a 24-hour bidding pass and place unlimited bids on live auctions for this category.</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.exploreBannerBtn} onPress={() => router.push('/payment/plans')}>
          <Text style={styles.exploreBannerBtnText}>Explore Plans</Text>
        </TouchableOpacity>
      </View>

      {/* Status Filter Chips matching Web Marketplace */}
      <View style={styles.statusChipsContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.statusChipsScroll}>
          {STATUS_FILTERS.map((filter) => {
            const active = selectedStatus === filter.id;
            return (
              <TouchableOpacity
                key={filter.id}
                style={[styles.statusChip, active && styles.statusChipActive]}
                onPress={() => setSelectedStatus(filter.id)}
              >
                <Text 
                  style={[styles.statusChipText, active && styles.statusChipTextActive]}
                  numberOfLines={1}
                >
                  {filter.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.categoryTabsContainer}>
        <CategoryTabs selected={selectedType} onSelect={setSelectedType} />
      </View>
      <ProductGrid
        products={products}
        onProductPress={(p) => {
          const productId = getProductId(p);
          if (productId) router.push(`/product/${productId}`);
        }}
        loading={loading}
        refreshing={refreshing}
        onRefresh={() => { setRefreshing(true); fetchProducts(); }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  searchContainer: { 
    paddingHorizontal: Spacing.base, 
    paddingTop: Spacing.md,
    flexShrink: 0,
  },
  bannerCard: {
    backgroundColor: '#FAF6EA',
    marginHorizontal: Spacing.base,
    marginTop: Spacing.md,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: '#EFEAE0',
    gap: Spacing.sm,
    flexShrink: 0,
  },
  bannerLeft: { flexDirection: 'row', gap: Spacing.sm, alignItems: 'flex-start' },
  bannerTextCol: { flex: 1, gap: 2 },
  bannerTitle: { fontSize: FontSizes.bodySmall, fontWeight: '700', color: Colors.text },
  bannerSubTitle: { fontSize: FontSizes.caption, color: Colors.textSecondary, lineHeight: 16 },
  exploreBannerBtn: {
    backgroundColor: '#6B1B71',
    borderRadius: BorderRadius.full,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignSelf: 'flex-end',
  },
  exploreBannerBtnText: { color: '#FFFFFF', fontSize: FontSizes.caption, fontWeight: '700' },
  statusChipsContainer: { 
    marginTop: Spacing.sm,
    flexShrink: 0,
  },
  statusChipsScroll: { paddingHorizontal: Spacing.base, gap: Spacing.xs },
  statusChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  statusChipText: {
    fontSize: FontSizes.caption,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  statusChipTextActive: {
    color: Colors.textInverse,
    fontWeight: '700',
  },
  categoryTabsContainer: {
    flexShrink: 0,
  },
});
