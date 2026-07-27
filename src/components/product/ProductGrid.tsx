import React from 'react';
import { FlatList, StyleSheet, RefreshControl, View } from 'react-native';
import { Colors, Spacing } from '../../constants/theme';
import { ProductCard } from './ProductCard';
import { EmptyState } from '../ui/EmptyState';
import { LoadingScreen } from '../ui/LoadingScreen';
import type { Product } from '../../types';

interface ProductGridProps {
  products: Product[];
  onProductPress: (product: Product) => void;
  loading?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  numColumns?: number;
  ListHeaderComponent?: React.ReactElement;
}

export const ProductGrid: React.FC<ProductGridProps> = ({
  products,
  onProductPress,
  loading = false,
  refreshing = false,
  onRefresh,
  numColumns = 2,
  ListHeaderComponent,
}) => {
  if (loading && products.length === 0) {
    return <LoadingScreen message="Loading products..." />;
  }

  return (
    <FlatList
      data={products}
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
      numColumns={numColumns}
      contentContainerStyle={styles.container}
      columnWrapperStyle={numColumns > 1 ? styles.row : undefined}
      ListHeaderComponent={ListHeaderComponent}
      ListEmptyComponent={
        <EmptyState
          icon="cart-outline"
          title="No Products"
          message="No products found matching your criteria."
        />
      }
      refreshControl={
        onRefresh ? (
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />
        ) : undefined
      }
      renderItem={({ item }) => (
        <View style={numColumns > 1 ? styles.gridItem : undefined}>
          <ProductCard product={item} onPress={() => onProductPress(item)} compact={numColumns > 1} />
        </View>
      )}
      showsVerticalScrollIndicator={false}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    padding: Spacing.base,
    paddingBottom: 100,
  },
  row: {
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  gridItem: {
    flex: 1,
  },
});
