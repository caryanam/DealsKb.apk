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

import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import {
  Colors,
  Spacing,
  FontSizes,
} from '../../src/constants/theme';

import { ProductCard } from '../../src/components/product/ProductCard';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { LoadingScreen } from '../../src/components/ui/LoadingScreen';

import { productsApi } from '../../src/api/products';
import { useToastStore } from '../../src/store/toastStore';
import { extractErrorMessage, getProductId } from '../../src/utils/helpers';

import type { Product } from '../../src/types';

const FILTER_TABS = [
  'all',
  'pending',
  'approved',
  'live',
  'ended',
  'rejected',
] as const;

type FilterType =
  (typeof FILTER_TABS)[number];

const normalizeStatus = (
  status?: string | null
): string =>
  String(status || '')
    .trim()
    .toLowerCase();

export default function SellerListingsScreen() {
  const router = useRouter();

  const showToast = useToastStore(
    (state) => state.showToast
  );

  const [products, setProducts] =
    useState<Product[]>([]);

  const [filter, setFilter] =
    useState<FilterType>('all');

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [startingAuctionId, setStartingAuctionId] =
    useState<string | null>(null);

  const fetchProducts =
    useCallback(async () => {
      try {
        const response =
          await productsApi.getMyProducts({
            mine: true,
          });

        const raw =
          (response.data as any)?.data ??
          response.data;

        const parsedProducts: Product[] =
          Array.isArray(raw)
            ? raw
            : Array.isArray(raw?.items)
              ? raw.items
              : [];

        const uniqueProducts =
          Array.from(
            new Map(
              parsedProducts.map((item) => [
                String(item.product_id ?? item.id ?? ''),
                item,
              ])
            ).values()
          );

        console.log(
          'MY PRODUCTS:',
          uniqueProducts.map(
            (product) => ({
              product_id:
                product.product_id,
              title: product.title,
              status: product.status,
            })
          )
        );

        setProducts(uniqueProducts);
      } catch (error: unknown) {
        console.log(
          'GET MY PRODUCTS ERROR:',
          error
        );

        showToast(
          extractErrorMessage(error),
          'error'
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    }, [showToast]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const filteredProducts =
    useMemo(() => {
      if (filter === 'all') {
        return products;
      }

      return products.filter(
        (product) =>
          normalizeStatus(
            product.status
          ) === filter
      );
    }, [filter, products]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchProducts();
  };

  const handleProductPress = (
    product: Product
  ) => {
    const productId =
      getProductId(product);

    if (!productId) {
      console.log(
        'PRODUCT WITHOUT ID:',
        JSON.stringify(
          product,
          null,
          2
        )
      );

      showToast(
        'Product ID is missing.',
        'error'
      );

      return;
    }

    router.push({
      pathname: '/product/[id]',
      params: {
        id: productId,
      },
    });
  };

  const startAuction = async (
    product: Product
  ) => {
    const productId =
      getProductId(product);

    if (!productId) {
      showToast(
        'Product ID is missing.',
        'error'
      );

      return;
    }

    if (startingAuctionId) {
      return;
    }

    try {
      setStartingAuctionId(
        productId
      );

      await productsApi.startAuction(
        productId
      );

      showToast(
        'Auction started!',
        'success'
      );

      await fetchProducts();
    } catch (error: unknown) {
      showToast(
        extractErrorMessage(error),
        'error'
      );
    } finally {
      setStartingAuctionId(null);
    }
  };

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <SafeAreaView
      style={styles.safe}
      edges={['top']}
    >
      <View style={styles.header}>
        <Text style={styles.title}>
          My Listings
        </Text>

        <TouchableOpacity
          style={styles.addBtn}
          onPress={() =>
            router.push('/product-form')
          }
          activeOpacity={0.8}
        >
          <Ionicons
            name="add"
            size={24}
            color={Colors.textInverse}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={
          false
        }
        contentContainerStyle={
          styles.filters
        }
      >
        {FILTER_TABS.map(
          (filterName, index) => (
            <TouchableOpacity
              key={`filter-${filterName}-${index}`}
              style={[
                styles.filterTab,
                filter === filterName &&
                  styles.filterTabActive,
              ]}
              onPress={() =>
                setFilter(filterName)
              }
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === filterName &&
                    styles.filterTextActive,
                ]}
              >
                {filterName}
              </Text>
            </TouchableOpacity>
          )
        )}
      </ScrollView>

      <FlatList
        data={filteredProducts}
        keyExtractor={(item, index) => {
          const id =
            item.id ??
            item.product_id ??
            item.notif_id ??
            item.chat_id ??
            item.message_id ??
            item.user_id ??
            item.type ??
            null;
          return id != null ? String(id) : `fallback-${index}`;
        }}
        contentContainerStyle={
          styles.list
        }
        showsVerticalScrollIndicator={
          false
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[Colors.primary]}
          />
        }
        ListEmptyComponent={
          <EmptyState
            icon="storefront-outline"
            title="No Listings"
            message="Create your first listing to start selling"
            actionLabel="Add Listing"
            onAction={() =>
              router.push('/product-form')
            }
          />
        }
        renderItem={({ item }) => {
          const productId =
            getProductId(item);

          const status =
            normalizeStatus(
              item.status
            );

          const isApproved =
            status === 'approved';

          const isStarting =
            startingAuctionId ===
            productId;

          return (
            <View
              style={styles.cardWrapper}
            >
              <ProductCard
                product={item}
                onPress={() =>
                  handleProductPress(item)
                }
              />

              {isApproved &&
                Boolean(productId) && (
                  <TouchableOpacity
                    style={[
                      styles.startAuction,
                      isStarting &&
                        styles.disabledButton,
                    ]}
                    disabled={isStarting}
                    onPress={() =>
                      startAuction(item)
                    }
                    activeOpacity={0.8}
                  >
                    <Ionicons
                      name="play-circle"
                      size={18}
                      color={
                        Colors.textInverse
                      }
                    />

                    <Text
                      style={
                        styles.startText
                      }
                    >
                      {isStarting
                        ? 'Starting...'
                        : 'Start Auction'}
                    </Text>
                  </TouchableOpacity>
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
    backgroundColor:
      Colors.background,
  },

  header: {
    flexDirection: 'row',
    justifyContent:
      'space-between',
    alignItems: 'center',
    padding: Spacing.xl,
  },

  title: {
    fontSize: FontSizes.h2,
    fontWeight: '700',
    color: Colors.text,
  },

  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor:
      Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },

  filters: {
    flexDirection: 'row',
    paddingHorizontal:
      Spacing.base,
    gap: Spacing.sm,
    paddingBottom: Spacing.sm,
  },

  filterTab: {
    paddingHorizontal:
      Spacing.md,
    paddingVertical:
      Spacing.xs,
    borderRadius: 20,
    backgroundColor:
      Colors.borderLight,
  },

  filterTabActive: {
    backgroundColor:
      Colors.primary,
  },

  filterText: {
    fontSize:
      FontSizes.caption,
    fontWeight: '600',
    color:
      Colors.textSecondary,
    textTransform:
      'capitalize',
  },

  filterTextActive: {
    color:
      Colors.textInverse,
  },

  list: {
    padding: Spacing.base,
    paddingBottom: 100,
    gap: Spacing.md,
    flexGrow: 1,
  },

  cardWrapper: {
    gap: Spacing.sm,
  },

  startAuction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    backgroundColor:
      Colors.secondary,
    paddingVertical:
      Spacing.sm,
    borderRadius: 8,
  },

  disabledButton: {
    opacity: 0.6,
  },

  startText: {
    color:
      Colors.textInverse,
    fontWeight: '700',
    fontSize:
      FontSizes.bodySmall,
  },
});