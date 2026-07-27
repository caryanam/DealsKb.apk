import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, BorderRadius, Shadows } from '../../src/constants/theme';
import { ProductCard } from '../../src/components/product/ProductCard';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { LoadingScreen } from '../../src/components/ui/LoadingScreen';
import { productsApi } from '../../src/api/products';
import { useWishlistStore } from '../../src/store/wishlistStore';
import { getProductId } from '../../src/utils/helpers';
import type { Product } from '../../src/types';

export default function WishlistScreen() {
  const router = useRouter();
  const { wishlist } = useWishlistStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchWishlistProducts = useCallback(async () => {
    if (wishlist.length === 0) {
      setProducts([]);
      setLoading(false);
      setRefreshing(false);
      return;
    }
    try {
      // Fetch all public products
      const res = await productsApi.getPublicProducts();
      const rawProducts = Array.isArray(res.data) ? res.data : [];
      
      // Filter products that are in the wishlist
      const filtered = rawProducts.filter(item => {
        const id = getProductId(item);
        return wishlist.includes(String(id));
      });
      setProducts(filtered);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [wishlist]);

  useEffect(() => {
    setLoading(true);
    fetchWishlistProducts();
  }, [fetchWishlistProducts]);

  if (loading) return <LoadingScreen message="Loading Wishlist..." />;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Wishlist</Text>
      </View>
      <FlatList
        data={products}
        keyExtractor={(item, index) => {
          const id = getProductId(item);
          return id || `wishlist-${index}`;
        }}
        contentContainerStyle={styles.list}
        numColumns={2}
        columnWrapperStyle={styles.row}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={() => { setRefreshing(true); fetchWishlistProducts(); }} 
            colors={[Colors.primary]} 
          />
        }
        ListEmptyComponent={
          <EmptyState 
            icon="heart-outline" 
            title="Wishlist is Empty" 
            message="Tap the heart icon on any product to save it here." 
            actionLabel="Explore Products" 
            onAction={() => router.push('/(buyer)/explore')} 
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
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.md,
  },
  title: { fontSize: FontSizes.h2, fontWeight: '700', color: Colors.text },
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
