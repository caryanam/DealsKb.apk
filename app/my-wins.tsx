import React, { useState, useEffect } from 'react';
import { FlatList, StyleSheet, TouchableOpacity, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes } from '../src/constants/theme';
import { ProductCard } from '../src/components/product/ProductCard';
import { EmptyState } from '../src/components/ui/EmptyState';
import { LoadingScreen } from '../src/components/ui/LoadingScreen';
import { usersApi } from '../src/api/users';
import { getProductId } from '../src/utils/helpers';
import type { Product } from '../src/types';

export default function MyWinsScreen() {
  const router = useRouter();
  const [wins, setWins] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await usersApi.getMyWins();
        const rawWins = Array.isArray(res.data) ? res.data : [];
        const uniqueWins = Array.from(new Map(rawWins.map(item => [String(item.product_id ?? item.id ?? ''), item])).values());
        setWins(uniqueWins);
      } catch {} finally { setLoading(false); }
    };
    fetch();
  }, []);

  if (loading) return <LoadingScreen />;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-back" size={24} color={Colors.text} /></TouchableOpacity>
        <Text style={styles.title}>My Wins</Text>
        <View style={{ width: 24 }} />
      </View>
      <FlatList
        data={wins}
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
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState icon="trophy-outline" title="No Wins Yet" message="Win auctions to see them here!" />}
        renderItem={({ item }) => {
          const productId = getProductId(item);
          return (
            <View style={styles.card}>
              <ProductCard
                product={item}
                onPress={() => {
                  if (productId) router.push(`/product/${productId}`);
                }}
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
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.base },
  title: { fontSize: FontSizes.h3, fontWeight: '700', color: Colors.text },
  list: { padding: Spacing.base, gap: Spacing.md, paddingBottom: 100 },
  card: {},
});
