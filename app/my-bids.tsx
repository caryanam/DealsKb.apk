import React, { useState, useEffect } from 'react';
import { FlatList, StyleSheet, TouchableOpacity, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes } from '../src/constants/theme';
import { Card } from '../src/components/ui/Card';
import { EmptyState } from '../src/components/ui/EmptyState';
import { LoadingScreen } from '../src/components/ui/LoadingScreen';
import { usersApi } from '../src/api/users';
import { formatINR, formatDate } from '../src/utils/format';
import type { Bid } from '../src/types';

export default function MyBidsScreen() {
  const router = useRouter();
  const [bids, setBids] = useState<Bid[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await usersApi.getMyBids();
        const rawBids = Array.isArray(res.data) ? res.data : [];
        const uniqueBids = Array.from(new Map(rawBids.map(item => [String(item.bid_id ?? item.id ?? ''), item])).values());
        setBids(uniqueBids);
      } catch {} finally { setLoading(false); }
    };
    fetch();
  }, []);

  if (loading) return <LoadingScreen />;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-back" size={24} color={Colors.text} /></TouchableOpacity>
        <Text style={styles.title}>My Bids</Text>
        <View style={{ width: 24 }} />
      </View>
      <FlatList
        data={bids}
        keyExtractor={(item, index) => {
          return item.bid_id != null 
            ? String(item.bid_id) 
            : (item.id != null 
                ? String(item.id) 
                : `bid-${item.product_id || ''}-${index}`);
        }}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState icon="hammer-outline" title="No Bids Yet" message="Place bids on live auctions" />}
        renderItem={({ item }) => (
          <Card onPress={() => item.product_id && router.push(`/product/${item.product_id}`)}>
            <Text style={styles.productTitle}>{item.product_title || 'Product'}</Text>
            <View style={styles.row}>
              <Text style={styles.amount}>{formatINR(item.amount)}</Text>
              <Text style={styles.date}>{formatDate(item.created_at)}</Text>
            </View>
          </Card>
        )} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.base },
  title: { fontSize: FontSizes.h3, fontWeight: '700', color: Colors.text },
  list: { padding: Spacing.base, gap: Spacing.md, paddingBottom: 100 },
  productTitle: { fontSize: FontSizes.body, fontWeight: '700', color: Colors.text, marginBottom: Spacing.xs },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  amount: { fontSize: FontSizes.h4, fontWeight: '800', color: Colors.primary },
  date: { fontSize: FontSizes.caption, color: Colors.textTertiary },
});
