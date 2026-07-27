import React, { useState, useEffect, useCallback } from 'react';
import { FlatList, StyleSheet, TouchableOpacity, Text, View, RefreshControl } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, Shadows } from '../../src/constants/theme';
import { ProductCard } from '../../src/components/product/ProductCard';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { LoadingScreen } from '../../src/components/ui/LoadingScreen';
import { ErrorState } from '../../src/components/ui/ErrorState';
import { productsApi } from '../../src/api/products';
import { getProductId } from '../../src/utils/helpers';
import type { Product } from '../../src/types';

const normalizeType = (val: any): string => {
  const str = String(val || '').toLowerCase().trim();
  if (str.startsWith('car')) return 'car';
  if (str.startsWith('bike')) return 'bike';
  if (str.startsWith('laptop')) return 'laptop';
  if (str.startsWith('mobile') || str.startsWith('phone')) return 'mobile';
  return '';
};

export default function CategoryScreen() {
  const router = useRouter();
  const { category } = useLocalSearchParams<{ category: string }>();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  // Map category param to singular type
  const targetType = normalizeType(category);

  const fetchProducts = useCallback(async () => {
    if (!targetType) {
      setProducts([]);
      setLoading(false);
      return;
    }

    try {
      // Query the API with product_type and live_or_upcoming status filter
      const res = await productsApi.getPublicProducts({ 
        product_type: targetType,
        status_filter: 'live_or_upcoming'
      });
      const rawProducts = Array.isArray(res.data) ? res.data : [];
      
      // Clean unique key mapping based on product ID
      const unique = Array.from(
        new Map(rawProducts.map(item => [String(item.product_id ?? item.id ?? ''), item])).values()
      );
      
      // Double check frontend filtering using our robust normalizeType function
      const filtered = unique.filter(
        item => normalizeType(item.product_type || item.category) === targetType
      );
      
      setProducts(filtered);
      setError('');
    } catch (err) {
      setError('Could not load products. Please check your connection.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [targetType]);

  useEffect(() => {
    if (!category) return;
    setLoading(true);
    fetchProducts();
  }, [category, fetchProducts]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchProducts();
  };

  const title = category ? String(category).charAt(0).toUpperCase() + String(category).slice(1) : '';

  if (loading) return <LoadingScreen message={`Loading ${title}...`} />;
  if (error) return <ErrorState message={error} onRetry={fetchProducts} />;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>{title}</Text>
        <View style={{ width: 40 }} />
      </View>

      <FlatList
        data={products}
        keyExtractor={(item, index) => {
          const id = item.product_id ?? item.id;
          return id != null ? String(id) : `fallback-${index}`;
        }}
        numColumns={2}
        contentContainerStyle={styles.list}
        columnWrapperStyle={styles.row}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />
        }
        ListEmptyComponent={
          <EmptyState 
            icon="cart-outline" 
            title={`No ${title}`} 
            message={`No listings found for the ${String(category || '').toLowerCase()} category.`} 
          />
        }
        renderItem={({ item }) => {
          const productId = getProductId(item);
          return (
            <View style={styles.gridItem}>
              <ProductCard
                product={item}
                onPress={() => {
                  if (productId) router.push(`/product/${productId}`);
                }}
                compact={true}
              />
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
  },
  backBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  title: { fontSize: FontSizes.h3, fontWeight: '800', color: Colors.text },
  list: { padding: Spacing.base, paddingBottom: 100 },
  row: {
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  gridItem: {
    flex: 1,
    maxWidth: '48%',
  },
});
