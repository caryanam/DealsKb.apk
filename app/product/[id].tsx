import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Dimensions, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, BorderRadius, Shadows } from '../../src/constants/theme';
import { StatusChip } from '../../src/components/ui/StatusChip';
import { Button } from '../../src/components/ui/Button';
import { BidItem } from '../../src/components/product/BidItem';
import { LoadingScreen } from '../../src/components/ui/LoadingScreen';
import { ErrorState } from '../../src/components/ui/ErrorState';
import { productsApi } from '../../src/api/products';
import { chatApi } from '../../src/api/chat';
import { paymentsApi } from '../../src/api/payments';
import { useAuthStore } from '../../src/store/authStore';
import { useToastStore } from '../../src/store/toastStore';
import { formatINR, formatDate } from '../../src/utils/format';
import { extractErrorMessage, getCategoryColor, getChatId, normalizeRole } from '../../src/utils/helpers';
import type { Product, Bid } from '../../src/types';

const { width } = Dimensions.get('window');

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  const currentUserId = user?.id || user?.user_id;
  const showToast = useToastStore((s) => s.showToast);
  const [product, setProduct] = useState<Product | null>(null);
  const [bids, setBids] = useState<Bid[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [photoIndex, setPhotoIndex] = useState(0);
  const [myPlans, setMyPlans] = useState<any[]>([]);
  const [passLoading, setPassLoading] = useState(false);

  const fetchProduct = async () => {
    try {
      const res = token
        ? await productsApi.getProduct(id!)
        : await productsApi.getPublicProduct(id!);
      setProduct(res.data);
      try {
        const bidRes = token
          ? await productsApi.getBids(id!)
          : await productsApi.getPublicBids(id!);
        setBids(Array.isArray(bidRes.data) ? bidRes.data : []);
      } catch { }
      if (token) {
        try {
          const myPlansRes = await paymentsApi.getMyPlans();
          setMyPlans(Array.isArray(myPlansRes.data) ? myPlansRes.data : []);
        } catch { }
      }
    } catch (err: any) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProduct(); }, [id]);

  const productType = (product?.product_type || product?.category || '').toString().toLowerCase();
  const hasActivePass = myPlans.some((p) => {
    if (p.active === false) return false;
    const myId = (p.plan_id || p.id || '').toLowerCase();
    const myProductType = (p.product_type || '').toLowerCase();
    return myProductType === productType || myId.includes(productType);
  });

  const [chatLoading, setChatLoading] = useState(false);

  const buyBiddingPass = async () => {
    const pType = (product?.product_type || product?.category || 'car').toString().toLowerCase();
    const planId = `buyer_${pType}_day`;
    setPassLoading(true);
    try {
      const res = await paymentsApi.createCCAvenuePayment({
        payment_type: 'BUYER_PASS',
        plan_id: planId,
      });
      const d = res.data;
      if (!d?.order_id || !d?.gateway_url || !d?.enc_request) {
        throw new Error('Payment session could not be initialized.');
      }
      router.push({
        pathname: '/payment/checkout',
        params: {
          orderId: d.order_id,
          gatewayUrl: d.gateway_url,
          encRequest: d.enc_request,
          accessCode: d.access_code,
          merchantId: d.merchant_id,
          planName: `${pType.toUpperCase()} Bidding Pass`,
        },
      });
    } catch (err: any) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setPassLoading(false);
    }
  };

  const requestChat = async () => {
    setChatLoading(true);
    try {
      const res = await chatApi.getOrCreateByProduct(id!);
      const conversation = res.data;
      const chatId = getChatId(conversation);
      router.push(`/chat/${chatId}`);
    } catch (err: any) {
      const errorMsg = extractErrorMessage(err);
      if (
        errorMsg.includes('accepts') ||
        errorMsg.includes('request') ||
        err.response?.status === 400 ||
        err.response?.status === 403
      ) {
        try {
          await chatApi.createRequest({ product_id: id! });
          showToast('Chat request sent to seller successfully!', 'success');
        } catch (reqErr: any) {
          const reqErrMsg = extractErrorMessage(reqErr);
          if (reqErrMsg.includes('already exists') || reqErrMsg.includes('sent')) {
            showToast('Chat request already sent. Waiting for seller to accept.', 'info');
          } else {
            showToast(reqErrMsg, 'error');
          }
        }
      } else {
        showToast(errorMsg, 'error');
      }
    } finally {
      setChatLoading(false);
    }
  };

  if (loading) return <LoadingScreen />;
  if (error || !product) return <ErrorState message={error} onRetry={fetchProduct} />;

  const photos = product.photos || [];
  const color = getCategoryColor(product.product_type);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Back button */}
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>

        {/* Photo Gallery */}
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(e) => setPhotoIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        >
          {photos.length > 0 ? photos.map((p, i) => (
            <Image key={`gallery-photo-${p}-${i}`} source={{ uri: p }} style={styles.photo} resizeMode="cover" />
          )) : (
            <View style={[styles.photo, styles.noPhoto]}>
              <Ionicons name="image-outline" size={60} color={Colors.textTertiary} />
            </View>
          )}
        </ScrollView>
        {photos.length > 1 && (
          <View style={styles.dots}>
            {photos.map((_, i) => (
              <View key={`gallery-dot-${i}`} style={[styles.dot, i === photoIndex && styles.dotActive]} />
            ))}
          </View>
        )}

        <View style={styles.content}>
          {/* Header */}
          <View style={styles.headerRow}>
            <View style={styles.badgeContainer}>
              <StatusChip status={product.status} size="md" />
              <View style={[styles.typeBadge, { backgroundColor: color + '15', borderColor: color, borderWidth: 1 }]}>
                <Text style={[styles.typeText, { color }]}>{(product.product_type || '').toUpperCase()}</Text>
              </View>
            </View>
          </View>
          
          <Text style={styles.title}>{product.title}</Text>
          
          <View style={styles.brandModelRow}>
            <Ionicons name="pricetag-outline" size={14} color={Colors.textSecondary} />
            <Text style={styles.brand}>{product.brand} • {product.model}</Text>
          </View>

          {/* Actions (Bidding Pass) */}
          {product.status === 'live' && (
            <Button 
              title="🔴 Join Live Auction" 
              onPress={() => router.push(`/product/auction/${product.product_id ?? product.id}`)} 
              size="lg" 
              style={styles.liveAuctionBtn}
            />
          )}
          {product.status === 'approved' && normalizeRole(user?.role) === 'buyer' && (
            hasActivePass ? (
              <View style={styles.activePassBanner}>
                <Ionicons name="checkmark-circle" size={22} color={Colors.success} />
                <Text style={styles.activePassBannerText}>
                  {productType.toUpperCase()} Bidding Pass Active
                </Text>
              </View>
            ) : (
              <View style={styles.passContainer}>
                <Button
                  title={`Buy ${((product?.product_type || product?.category || 'Category').toString()).toUpperCase()} Bidding Pass`}
                  onPress={buyBiddingPass}
                  loading={passLoading}
                  variant="primary"
                  size="lg"
                  icon={<Ionicons name="ticket" size={18} color="#FFFFFF" />}
                />
                <Text style={styles.passSubtext}>
                  * Requires a 24-hour bidding pass to place unlimited live auction bids.
                </Text>
              </View>
            )
          )}
          {product.status === 'ended' && !!currentUserId && product.winner_id === currentUserId && (
            <View style={styles.congratsCard}>
              <Ionicons name="trophy" size={32} color="#D97706" />
              <View style={styles.congratsTextContainer}>
                <Text style={styles.congratsTitle}>Congratulations!</Text>
                <Text style={styles.congratsSubtitle}>You won this listing.</Text>
              </View>
              <Button
                title="Contact Seller"
                onPress={requestChat}
                loading={chatLoading}
                size="md"
                style={{ backgroundColor: Colors.primary, borderColor: Colors.primary, marginTop: Spacing.sm }}
                icon={<Ionicons name="chatbubble-outline" size={18} color={Colors.textInverse} />}
              />
            </View>
          )}

          {/* Details Section */}
          <View style={styles.cardSection}>
            <View style={styles.sectionHeaderRow}>
              <Ionicons name="document-text-outline" size={18} color={Colors.primary} />
              <Text style={styles.sectionHeaderTitle}>Details</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Condition</Text>
              <Text style={styles.detailValue}>{product.condition || 'N/A'}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Listed On</Text>
              <Text style={styles.detailValue}>{formatDate(product.created_at)}</Text>
            </View>
            {product.bid_count !== undefined && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Total Bids</Text>
                <Text style={styles.detailValue}>{product.bid_count}</Text>
              </View>
            )}
          </View>

          {/* Description Section */}
          <View style={styles.cardSection}>
            <View style={styles.sectionHeaderRow}>
              <Ionicons name="information-circle-outline" size={18} color={Colors.primary} />
              <Text style={styles.sectionHeaderTitle}>Description</Text>
            </View>
            <View style={styles.divider} />
            <Text style={styles.description}>{product.description}</Text>
          </View>

          {/* Specifications Section */}
          {product.specifications && Object.keys(product.specifications).length > 0 && (
            <View style={styles.cardSection}>
              <View style={styles.sectionHeaderRow}>
                <Ionicons name="list-outline" size={18} color={Colors.primary} />
                <Text style={styles.sectionHeaderTitle}>Specifications</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.specsGrid}>
                {Object.entries(product.specifications).map(([key, val], index) => (
                  <View style={styles.specGridItem} key={`spec-${key}-${index}`}>
                    <Text style={styles.specGridLabel}>{key.replace(/_/g, ' ')}</Text>
                    <Text style={styles.specGridValue}>{String(val)}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}



          {/* Chat / Report Buttons */}
          <View style={styles.actionRow}>
            {user && user.id !== product.seller_id && (
              <Button 
                title="Request Chat" 
                onPress={requestChat} 
                loading={chatLoading} 
                variant="outline" 
                size="md" 
                style={styles.chatButton}
                icon={<Ionicons name="chatbubble-outline" size={18} color={Colors.primary} />} 
              />
            )}
            <Button 
              title="Report Listing" 
              onPress={() => router.push({ pathname: '/report', params: { product_id: id } })} 
              variant="ghost" 
              size="md" 
              style={styles.reportButton}
              icon={<Ionicons name="flag-outline" size={18} color={Colors.error} />} 
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  backBtn: { position: 'absolute', top: Spacing.md, left: Spacing.base, zIndex: 10, width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.surface + 'DD', justifyContent: 'center', alignItems: 'center' },
  photo: { width, height: 280 },
  noPhoto: { backgroundColor: Colors.borderLight, justifyContent: 'center', alignItems: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, paddingVertical: Spacing.sm },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.border },
  dotActive: { backgroundColor: Colors.primary, width: 20 },
  content: { padding: Spacing.xl, gap: Spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  typeBadge: { paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.full },
  typeText: { fontSize: FontSizes.caption, fontWeight: '700', textTransform: 'capitalize' },
  title: { fontSize: FontSizes.h2, fontWeight: '800', color: Colors.text },
  brand: { fontSize: FontSizes.body, color: Colors.textSecondary },
  priceCard: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: Colors.card, borderRadius: BorderRadius.md, padding: Spacing.base, borderWidth: 1, borderColor: Colors.borderLight },
  priceLabel: { fontSize: FontSizes.caption, color: Colors.textSecondary, marginBottom: 2 },
  price: { fontSize: FontSizes.h2, fontWeight: '800', color: Colors.primary },
  listedPrice: { fontSize: FontSizes.h4, fontWeight: '600', color: Colors.textSecondary, textDecorationLine: 'line-through' },
  section: { marginTop: Spacing.md },
  sectionTitle: { fontSize: FontSizes.h4, fontWeight: '700', color: Colors.text, marginBottom: Spacing.md },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.borderLight },
  detailLabel: { fontSize: FontSizes.bodySmall, color: Colors.textSecondary, textTransform: 'capitalize' },
  detailValue: { fontSize: FontSizes.bodySmall, fontWeight: '600', color: Colors.text },
  description: { fontSize: FontSizes.bodySmall, color: Colors.textSecondary, lineHeight: 20 },
  actionRow: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.md, paddingBottom: 40 },
  congratsCard: {
    backgroundColor: '#DCFCE7',
    borderColor: '#22C55E',
    borderWidth: 1.5,
    borderRadius: BorderRadius.md,
    padding: Spacing.base,
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  congratsTextContainer: { alignItems: 'center' },
  congratsTitle: { fontSize: FontSizes.body, fontWeight: '800', color: '#15803D', textAlign: 'center' },
  congratsSubtitle: { fontSize: FontSizes.bodySmall, color: '#166534', textAlign: 'center', marginTop: 2 },
  activePassBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: '#86EFAC',
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.base,
    marginTop: Spacing.sm,
  },
  activePassBannerText: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '700',
    color: '#15803D',
  },
  cardSection: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    marginTop: Spacing.md,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  sectionHeaderTitle: {
    fontSize: FontSizes.body,
    fontWeight: '800',
    color: Colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: Spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badgeContainer: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  brandModelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: 2,
  },
  liveAuctionBtn: {
    backgroundColor: '#EF4444',
    borderColor: '#EF4444',
  },
  passContainer: {
    gap: Spacing.xs,
    marginTop: Spacing.sm,
  },
  passSubtext: {
    fontSize: 10,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  chatButton: {
    flex: 1.5,
  },
  reportButton: {
    flex: 1,
  },
  specsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    justifyContent: 'space-between',
  },
  specGridItem: {
    width: '47%',
    backgroundColor: '#FAF7F2',
    padding: Spacing.sm + 2,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: '#EFEAE0',
    gap: 2,
  },
  specGridLabel: {
    fontSize: 10,
    color: '#8B8278',
    textTransform: 'uppercase',
    fontWeight: '700',
  },
  specGridValue: {
    fontSize: 13,
    color: '#1F1A1D',
    fontWeight: '600',
  },
});
