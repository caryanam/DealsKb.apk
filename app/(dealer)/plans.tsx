import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, BorderRadius, Shadows } from '../../src/constants/theme';
import { Button } from '../../src/components/ui/Button';
import { LoadingScreen } from '../../src/components/ui/LoadingScreen';
import { paymentsApi } from '../../src/api/payments';
import { useToastStore } from '../../src/store/toastStore';
import { extractErrorMessage } from '../../src/utils/helpers';
import type { PaymentPlan } from '../../src/types';

const FALLBACK_DEALER_PLANS: PaymentPlan[] = [
  {
    plan_id: 'dealer_mobile_monthly',
    plan_name: 'Dealer Mobile Plan',
    payment_type: 'DEALER_PLAN',
    role: 'Dealer',
    product_type: 'mobile',
    amount: 999,
    duration_days: 30,
    description: '₹999/month (+ 18% GST) for unlimited Mobile listings.',
  },
  {
    plan_id: 'dealer_laptop_bike_monthly',
    plan_name: 'Dealer Laptop & Bike Plan',
    payment_type: 'DEALER_PLAN',
    role: 'Dealer',
    product_type: 'laptop,bike',
    amount: 1999,
    duration_days: 30,
    description: '₹1999/month (+ 18% GST) for unlimited Laptop & Bike listings.',
  },
  {
    plan_id: 'dealer_car_monthly',
    plan_name: 'Dealer Car Plan',
    payment_type: 'DEALER_PLAN',
    role: 'Dealer',
    product_type: 'car',
    amount: 2999,
    duration_days: 30,
    description: '₹2999/month (+ 18% GST) for unlimited Car listings.',
  },
];

export default function DealerPlansScreen() {
  const router = useRouter();
  const showToast = useToastStore((s) => s.showToast);
  const [plans, setPlans] = useState<PaymentPlan[]>([]);
  const [myPlans, setMyPlans] = useState<PaymentPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState<string | null>(null);

  const fetch = async () => {
    try {
      const [plansRes, myRes] = await Promise.all([paymentsApi.getPlans(), paymentsApi.getMyPlans()]);
      const all = Array.isArray(plansRes.data) ? plansRes.data : [];
      const dealerOnly = all.filter((p: any) =>
        (p.plan_id || p.id || '').includes('dealer') ||
        (p.payment_type || p.plan_type || '').includes('DEALER')
      );
      const merged = FALLBACK_DEALER_PLANS.map((fb) => {
        const match = dealerOnly.find((p: any) => (p.plan_id || p.id) === fb.plan_id);
        return match ? { ...fb, ...match } : fb;
      });
      setPlans(merged);
      setMyPlans(Array.isArray(myRes.data) ? myRes.data : []);
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const purchase = async (plan: PaymentPlan) => {
    const pId = plan.plan_id || plan.id || '';
    if (!pId) return;
    setPurchasing(pId);
    try {
      const res = await paymentsApi.createCCAvenuePayment({
        payment_type: 'DEALER_PLAN',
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
      <Text style={styles.title}>Dealer Plans</Text>
      <FlatList
        data={plans}
        keyExtractor={(item, index) => String(item.plan_id || item.id || `fallback-${index}`)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const pId = item.plan_id || item.id || '';
          let pName = item.plan_name || item.name || item.title || pId;
          if (pName === 'Dealer Mobile Monthly Plan') pName = 'Dealer Mobile Plan';
          if (pName === 'Dealer Laptop & Bike Monthly Plan') pName = 'Dealer Laptop & Bike Plan';
          if (pName === 'Dealer Car Monthly Plan') pName = 'Dealer Car Plan';

          const amt = Number(item.amount ?? item.price ?? 1);
          const isActive = myPlans.some((p) => (p.plan_id || p.id) === pId && p.active !== false);

          let desc = item.description || '';
          if (!desc) {
            if (pId.includes('mobile')) {
              desc = '₹999/month (+ 18% GST) for unlimited Mobile listings.';
            } else if (pId.includes('laptop') || pId.includes('bike')) {
              desc = '₹1999/month (+ 18% GST) for unlimited Laptop & Bike listings.';
            } else if (pId.includes('car')) {
              desc = '₹2999/month (+ 18% GST) for unlimited Car listings.';
            }
          }

          let btnTitle = 'Subscribe';
          if (pId.includes('mobile')) {
            btnTitle = `Activate Mobile Plan (₹999 + GST)`;
          } else if (pId.includes('laptop') || pId.includes('bike')) {
            btnTitle = `Activate Laptop & Bike Plan (₹1999 + GST)`;
          } else if (pId.includes('car')) {
            btnTitle = `Activate Car Plan (₹2999 + GST)`;
          }

          return (
            <View style={[styles.card, Shadows.base, isActive && styles.cardActive]}>
              <View style={styles.cardHeader}>
                <View style={styles.iconContainer}>
                  <Ionicons
                    name={isActive ? "shield-checkmark" : "shield-outline"}
                    size={28}
                    color={isActive ? Colors.success : Colors.primary}
                  />
                </View>
                <View style={styles.infoContainer}>
                  <Text style={styles.planName}>{pName}</Text>
                  <Text style={styles.description}>{desc}</Text>
                </View>
              </View>

              {isActive ? (
                <View style={styles.activeContainer}>
                  <Ionicons name="checkmark-circle" size={18} color={Colors.success} />
                  <Text style={styles.activeText}>Active Plan</Text>
                </View>
              ) : (
                <Button
                  title={btnTitle}
                  onPress={() => purchase(item)}
                  loading={purchasing === pId}
                  variant="primary"
                  style={styles.actionButton}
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
  title: { fontSize: FontSizes.h2, fontWeight: '700', color: Colors.text, paddingHorizontal: Spacing.xl, paddingTop: Spacing.xl, marginBottom: Spacing.sm },
  list: { padding: Spacing.base, gap: Spacing.md, paddingBottom: 100 },
  card: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    gap: Spacing.md,
  },
  cardActive: { borderColor: Colors.success, borderWidth: 1.5 },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  iconContainer: {
    paddingTop: 2,
  },
  infoContainer: {
    flex: 1,
    gap: 4,
  },
  planName: {
    fontSize: FontSizes.h4,
    fontWeight: '700',
    color: Colors.text,
  },
  description: {
    fontSize: FontSizes.bodySmall,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  activeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#E8F5E9',
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.xs,
  },
  activeText: {
    fontSize: FontSizes.body,
    fontWeight: '700',
    color: Colors.success,
  },
  actionButton: {
    marginTop: Spacing.xs,
  },
});
