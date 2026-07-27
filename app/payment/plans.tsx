import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, BorderRadius, Shadows } from '../../src/constants/theme';
import { Button } from '../../src/components/ui/Button';
import { LoadingScreen } from '../../src/components/ui/LoadingScreen';
import { useAuthStore } from '../../src/store/authStore';
import { useToastStore } from '../../src/store/toastStore';
import { paymentsApi } from '../../src/api/payments';
import { formatINR } from '../../src/utils/format';
import { extractErrorMessage } from '../../src/utils/helpers';
import type { PaymentPlan } from '../../src/types';

const FALLBACK_PLANS: PaymentPlan[] = [
  {
    plan_id: 'buyer_mobile_day',
    plan_name: 'Mobile Buyer Pass',
    payment_type: 'BUYER_PASS',
    product_type: 'mobile',
    amount: 1,
    duration_days: 1,
    description: 'Unlimited mobile bidding for 24 hours.',
  },
  {
    plan_id: 'buyer_laptop_day',
    plan_name: 'Laptop Buyer Pass',
    payment_type: 'BUYER_PASS',
    product_type: 'laptop',
    amount: 1,
    duration_days: 1,
    description: 'Unlimited laptop bidding for 24 hours.',
  },
  {
    plan_id: 'buyer_car_day',
    plan_name: 'Car Buyer Pass',
    payment_type: 'BUYER_PASS',
    product_type: 'car',
    amount: 1,
    duration_days: 1,
    description: 'Unlimited car bidding for 24 hours.',
  },
  {
    plan_id: 'buyer_bike_day',
    plan_name: 'Bike Buyer Pass',
    payment_type: 'BUYER_PASS',
    product_type: 'bike',
    amount: 1,
    duration_days: 1,
    description: 'Unlimited bike bidding for 24 hours.',
  },
];

export default function PaymentPlansScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const showToast = useToastStore((s) => s.showToast);
  const [plans, setPlans] = useState<PaymentPlan[]>([]);
  const [myPlans, setMyPlans] = useState<PaymentPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [purchasing, setPurchasing] = useState<string | null>(null);

  const fetch = async () => {
    try {
      const [plansRes, myRes] = await Promise.all([
        paymentsApi.getPlans(),
        paymentsApi.getMyPlans(),
      ]);
      const backendPlans = Array.isArray(plansRes.data) ? plansRes.data : [];
      const myPlanList = Array.isArray(myRes.data) ? myRes.data : [];
      setMyPlans(myPlanList);

      const buyerOnly = backendPlans.filter((p: any) =>
        (p.payment_type || p.type || '').toUpperCase() === 'BUYER_PASS' ||
        (p.plan_id || p.id || '').includes('buyer_')
      );

      const merged = FALLBACK_PLANS.map((fb) => {
        const match = buyerOnly.find((p: any) => (p.plan_id || p.id) === fb.plan_id);
        return match ? { ...fb, ...match } : fb;
      });

      setPlans(merged);
    } catch {} finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { fetch(); }, []);

  const purchasePlan = async (plan: PaymentPlan) => {
    const pId = plan.plan_id || plan.id;
    if (!pId) return;
    setPurchasing(pId);
    try {
      const isDealer = pId.includes('dealer') || plan.payment_type === 'DEALER_PLAN';
      const paymentType = isDealer ? 'DEALER_PLAN' : (plan.payment_type || 'BUYER_PASS');

      const res = await paymentsApi.createCCAvenuePayment({
        payment_type: paymentType,
        plan_id: pId,
      });

      const d = res.data;
      if (!d?.order_id || !d?.gateway_url || !d?.enc_request) {
        throw new Error('Payment session could not be initialized by server.');
      }

      router.push({
        pathname: '/payment/checkout',
        params: {
          orderId: d.order_id,
          gatewayUrl: d.gateway_url,
          encRequest: d.enc_request,
          accessCode: d.access_code,
          merchantId: d.merchant_id,
          planName: plan.plan_name || plan.name || pId,
        },
      });
    } catch (err: any) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setPurchasing(null);
    }
  };

  if (loading) return <LoadingScreen />;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Payment Plans</Text>
        <View style={{ width: 24 }} />
      </View>

      <FlatList
        data={plans}
        keyExtractor={(item, index) => {
          const id = item.plan_id || item.id || `fallback-${index}`;
          return String(id);
        }}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetch(); }} colors={[Colors.primary]} />}
        renderItem={({ item }) => {
          const pId = item.plan_id || item.id;
          const pName = item.plan_name || item.name || item.title || pId;
          const amt = Number(item.amount ?? item.price ?? 1);
          const dur = item.duration_days ? `${item.duration_days * 24} Hours Access` : (item.duration || '24 Hours');
          const pType = (item.product_type || '').toLowerCase();
          const desc = item.description || (pType ? `Unlimited bidding on ${pType.toUpperCase()} auctions.` : 'Unlimited bidding pass.');

          const isActive = myPlans.some((p) => {
            const myId = p.plan_id || p.id;
            return myId === pId && (p.active !== false);
          });

          return (
            <View style={[styles.planCard, Shadows.base, isActive && styles.planCardActive]}>
              <View style={styles.cardHeaderRow}>
                <View style={styles.iconTagRow}>
                  <Ionicons
                    name={pType.includes('car') ? 'car' : pType.includes('bike') ? 'bicycle' : pType.includes('laptop') ? 'laptop' : 'hardware-chip'}
                    size={22}
                    color={Colors.primary}
                  />
                  <Text style={styles.planName}>{pName}</Text>
                </View>
                {isActive && (
                  <View style={styles.activeBadge}>
                    <Ionicons name="checkmark-circle" size={14} color={Colors.success} />
                    <Text style={styles.activeText}>Active</Text>
                  </View>
                )}
              </View>

              <Text style={styles.planDesc}>{desc}</Text>

              <View style={styles.priceRow}>
                <Text style={styles.planPrice}>{formatINR(amt)}</Text>
                <Text style={styles.planDuration}>/ {dur}</Text>
              </View>

              {!isActive && (
                <Button
                  title={`Purchase ${pName}`}
                  onPress={() => purchasePlan(item)}
                  loading={purchasing === pId}
                  size="md"
                />
              )}
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.xl },
  title: { fontSize: FontSizes.h3, fontWeight: '700', color: Colors.text },
  list: { padding: Spacing.base, paddingBottom: 100, gap: Spacing.md },
  planCard: {
    backgroundColor: Colors.card, borderRadius: BorderRadius.lg, padding: Spacing.xl,
    borderWidth: 1, borderColor: Colors.borderLight, gap: Spacing.sm,
  },
  planCardActive: { borderColor: Colors.success },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  iconTagRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, flex: 1 },
  activeBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Colors.successLight, paddingHorizontal: Spacing.sm, paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  activeText: { fontSize: FontSizes.caption, fontWeight: '700', color: Colors.success },
  planName: { fontSize: FontSizes.h4, fontWeight: '700', color: Colors.text },
  planDesc: { fontSize: FontSizes.bodySmall, color: Colors.textSecondary, lineHeight: 20 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: Spacing.xs, marginVertical: 4 },
  planPrice: { fontSize: FontSizes.h2, fontWeight: '800', color: Colors.primary },
  planDuration: { fontSize: FontSizes.bodySmall, color: Colors.textTertiary, fontWeight: '500' },
});

