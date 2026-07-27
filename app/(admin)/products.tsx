import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  ScrollView,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';

import {
  Colors,
  Spacing,
  FontSizes,
  BorderRadius,
} from '../../src/constants/theme';

import { ProductCard } from '../../src/components/product/ProductCard';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { LoadingScreen } from '../../src/components/ui/LoadingScreen';

import { productsApi } from '../../src/api/products';
import { adminApi } from '../../src/api/admin';

import { useToastStore } from '../../src/store/toastStore';
import { extractErrorMessage, getProductId } from '../../src/utils/helpers';

import type { Product } from '../../src/types';

export type ProductFilterOption =
  | 'All'
  | 'Review Pending'
  | 'Upcoming auction'
  | 'Auction ended';

const PRODUCT_FILTERS: ProductFilterOption[] = [
  'All',
  'Review Pending',
  'Upcoming auction',
  'Auction ended',
];

const normalizeStatus = (status?: string | null): string =>
  String(status || '')
    .trim()
    .toLowerCase();

export default function AdminProductsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ status?: string }>();
  const showToast = useToastStore((state) => state.showToast);

  const [products, setProducts] = useState<Product[]>([]);
  const [activeFilter, setActiveFilter] = useState<ProductFilterOption>(() => {
    if (params.status === 'pending') return 'Review Pending';
    if (params.status === 'approved') return 'Upcoming auction';
    if (params.status === 'rejected') return 'Auction ended';
    return 'All';
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionProductId, setActionProductId] = useState<string | null>(null);

  const fetchProducts = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      // Fetch both pending and all admin product history
      const [pendingRes, historyRes] = await Promise.allSettled([
        productsApi.getMyProducts({ status_filter: 'pending' } as any),
        adminApi.getProductsHistory(),
      ]);

      let pendingList: Product[] = [];
      if (pendingRes.status === 'fulfilled') {
        const raw = (pendingRes.value.data as any)?.data ?? pendingRes.value.data;
        pendingList = Array.isArray(raw)
          ? raw
          : Array.isArray(raw?.items)
          ? raw.items
          : Array.isArray(raw?.results)
          ? raw.results
          : [];
      }

      let historyList: Product[] = [];
      if (historyRes.status === 'fulfilled') {
        const raw = (historyRes.value.data as any)?.data ?? historyRes.value.data;
        historyList = Array.isArray(raw)
          ? raw
          : Array.isArray(raw?.items)
          ? raw.items
          : Array.isArray(raw?.results)
          ? raw.results
          : [];
      }

      const combined = [...pendingList, ...historyList];
      const uniqueProducts = Array.from(
        new Map(
          combined.map((item) => [
            String(item.product_id ?? item.id ?? ''),
            item,
          ])
        ).values()
      );

      setProducts(uniqueProducts);
    } catch (error: unknown) {
      console.log('ADMIN PRODUCTS FETCH ERROR:', error);
      showToast(extractErrorMessage(error), 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchProducts(true);
  };

  // Filter products dynamically based on selected tab option
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const st = normalizeStatus(product.status);
      if (activeFilter === 'All') return true;
      if (activeFilter === 'Review Pending') return st === 'pending';
      if (activeFilter === 'Upcoming auction') {
        return st === 'approved' || st === 'upcoming' || st === 'active' || st === 'live';
      }
      if (activeFilter === 'Auction ended') {
        return st === 'ended' || st === 'completed' || st === 'sold' || st === 'rejected';
      }
      return true;
    });
  }, [products, activeFilter]);

  const handleApprove = async (product: Product) => {
    const productId = getProductId(product);
    if (!productId) {
      showToast('Product ID is missing.', 'error');
      return;
    }

    try {
      setActionProductId(productId);
      await adminApi.reviewProduct(productId, { status: 'approved' });
      showToast('Product approved successfully.', 'success');
      await fetchProducts(true);
    } catch (error: unknown) {
      showToast(extractErrorMessage(error), 'error');
    } finally {
      setActionProductId(null);
    }
  };

  const handleReject = async (product: Product) => {
    const productId = getProductId(product);
    if (!productId) {
      showToast('Product ID is missing.', 'error');
      return;
    }

    try {
      setActionProductId(productId);
      await adminApi.reviewProduct(productId, {
        status: 'rejected',
        reject_reason: 'Rejected by admin',
      } as any);
      showToast('Product rejected successfully.', 'success');
      await fetchProducts(true);
    } catch (error: unknown) {
      showToast(extractErrorMessage(error), 'error');
    } finally {
      setActionProductId(null);
    }
  };

  if (loading && products.length === 0) {
    return <LoadingScreen message="Loading Admin Products..." />;
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header Navbar */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1F1A1D" />
        </TouchableOpacity>
        <Text style={styles.title}>Manage Products</Text>
        <Text style={styles.countBadge}>{filteredProducts.length}</Text>
      </View>

      {/* Filter Options Bar: All, Review Pending, Upcoming auction, Auction ended */}
      <View style={styles.filterBarWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScrollContent}
        >
          {PRODUCT_FILTERS.map((filter) => {
            const isActive = activeFilter === filter;
            return (
              <TouchableOpacity
                key={filter}
                activeOpacity={0.8}
                onPress={() => setActiveFilter(filter)}
                style={[
                  styles.filterChip,
                  isActive ? styles.filterChipActive : styles.filterChipInactive,
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    isActive ? styles.filterChipTextActive : styles.filterChipTextInactive,
                  ]}
                >
                  {filter}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Products List */}
      <FlatList
        data={filteredProducts}
        keyExtractor={(item, index) => {
          const id = getProductId(item) ?? item.id ?? item.product_id ?? null;
          return id != null ? String(id) : `prod-${index}`;
        }}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#6B1B71']}
          />
        }
        ListEmptyComponent={
          <EmptyState
            icon="cube-outline"
            title={`No ${activeFilter} Products`}
            message={`There are currently no products in the "${activeFilter}" section.`}
          />
        }
        renderItem={({ item }) => {
          const productId = getProductId(item);
          const isProcessing = actionProductId === productId;
          const isPending = normalizeStatus(item.status) === 'pending';

          return (
            <View style={styles.cardWrapper}>
              <ProductCard
                product={item}
                onPress={() => {
                  if (productId) {
                    router.push({
                      pathname: '/product/[id]',
                      params: { id: productId },
                    });
                  }
                }}
              />

              {/* Status Badge for Non-Pending Listings */}
              {!isPending && (
                <View style={styles.statusBadgeRow}>
                  <Text style={styles.statusLabelText}>
                    Status:{' '}
                    <Text style={styles.statusValueText}>
                      {String(item.status || 'Active').toUpperCase()}
                    </Text>
                  </Text>
                </View>
              )}

              {/* Approve & Reject Action Buttons for Pending Items */}
              {isPending && (
                <View style={styles.actions}>
                  <TouchableOpacity
                    disabled={isProcessing}
                    style={[
                      styles.actionButton,
                      styles.rejectButton,
                      isProcessing && styles.disabledButton,
                    ]}
                    onPress={() => handleReject(item)}
                  >
                    <Ionicons name="close-circle-outline" size={18} color="#FFFFFF" />
                    <Text style={styles.actionText}>Reject</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    disabled={isProcessing}
                    style={[
                      styles.actionButton,
                      styles.approveButton,
                      isProcessing && styles.disabledButton,
                    ]}
                    onPress={() => handleApprove(item)}
                  >
                    <Ionicons name="checkmark-circle-outline" size={18} color="#FFFFFF" />
                    <Text style={styles.actionText}>
                      {isProcessing ? 'Processing...' : 'Approve'}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#FAF6EA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#D8CFC1',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '900',
    color: '#1F1A1D',
  },
  countBadge: {
    minWidth: 32,
    textAlign: 'center',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#6B1B71',
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
  },
  filterBarWrap: {
    paddingVertical: Spacing.sm,
  },
  filterScrollContent: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.xs + 2,
    alignItems: 'center',
  },
  filterChip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xs + 3,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  filterChipActive: {
    backgroundColor: '#6B1B71',
    borderColor: '#1F1A1D',
  },
  filterChipInactive: {
    backgroundColor: '#FFFFFF',
    borderColor: '#D8CFC1',
  },
  filterChipText: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '800',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  filterChipTextInactive: {
    color: '#1F1A1D',
  },
  list: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xs,
    paddingBottom: 100,
    gap: Spacing.md,
  },
  cardWrapper: {
    gap: Spacing.sm,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#1F1A1D',
    padding: Spacing.sm,
  },
  statusBadgeRow: {
    backgroundColor: '#FAF6EA',
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D8CFC1',
    alignSelf: 'flex-start',
  },
  statusLabelText: {
    fontSize: 12,
    color: '#666666',
    fontWeight: '600',
  },
  statusValueText: {
    fontWeight: '900',
    color: '#1F1A1D',
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: 4,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#1F1A1D',
  },
  rejectButton: {
    backgroundColor: '#DC2626',
  },
  approveButton: {
    backgroundColor: '#16A34A',
  },
  disabledButton: {
    opacity: 0.6,
  },
  actionText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: FontSizes.bodySmall,
  },
});