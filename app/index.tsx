import React, { useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { Redirect, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../src/store/authStore';
import { normalizeRole } from '../src/utils/helpers';
import { Colors, Spacing, FontSizes, BorderRadius, Shadows } from '../src/constants/theme';

const CATEGORY_ITEMS = [
  {
    type: 'car',
    title: 'Cars',
    sketch: require('../assets/category_car_sketch.png'),
  },
  {
    type: 'bike',
    title: 'Bikes',
    sketch: require('../assets/category_bike_sketch.png'),
  },
  {
    type: 'laptop',
    title: 'Laptops',
    sketch: require('../assets/category_laptop_sketch.png'),
  },
  {
    type: 'mobile',
    title: 'Mobiles',
    sketch: require('../assets/category_mobile_sketch.png'),
  },
];

const PRICING_PLANS = [
  {
    category: 'Mobile',
    image: require('../assets/category_mobile_sketch.png'),
    seller: '₹11.80',
    buyer: '₹24.78',
    dealer: '₹1,178.82',
    regularLimit: '401',
    offerLimit: '1,000',
  },
  {
    category: 'Laptop',
    image: require('../assets/category_laptop_sketch.png'),
    seller: '₹59.00',
    buyer: '₹60.18',
    dealer: '₹2,358.82',
    regularLimit: '300',
    offerLimit: '500',
  },
  {
    category: 'Bike',
    image: require('../assets/category_bike_sketch.png'),
    seller: '₹118.00',
    buyer: '₹119.18',
    dealer: '₹2,358.82',
    regularLimit: '150',
    offerLimit: '500',
  },
  {
    category: 'Car',
    image: require('../assets/category_car_sketch.png'),
    seller: '₹590.00',
    buyer: '₹591.18',
    dealer: '₹3,538.82',
    regularLimit: '30',
    offerLimit: '100',
  },
];

const ABOUT_FEATURES = [
  {
    icon: 'shield-checkmark-outline',
    color: '#059669',
    bgColor: '#ECFDF5',
    title: '100% Verified Listings',
    desc: 'Admins verify vehicle RC, gadget barcodes, and invoice copies manually before approval. Zero spam, zero fake ads.',
  },
  {
    icon: 'flash-outline',
    color: '#EF4444',
    bgColor: '#FEF2F2',
    title: 'Instant Sockets Sync',
    desc: 'WebSocket integration pushes every single price, timestamp, and winner to active users within milliseconds.',
  },
  {
    icon: 'ticket-outline',
    color: '#6B1B71',
    bgColor: '#F5ECDD',
    title: 'Modern Bidding Passes',
    desc: 'Unlock unlimited live auction bids for 24 hours at minimal costs on cars, bikes, laptops, and mobiles.',
  },
  {
    icon: 'chatbubbles-outline',
    color: '#B2772D',
    bgColor: '#FFFBEB',
    title: 'Seamless Direct Chat',
    desc: 'No middleman fees. Chat directly with the winning buyer or listing owner to coordinate transaction closing.',
  },
  {
    icon: 'time-outline',
    color: '#2563EB',
    bgColor: '#EFF6FF',
    title: 'Fair Clock Extensions',
    desc: 'Last-minute bids automatically extend the 30-minute countdown timer to block snipe bots and ensure fair competition.',
  },
  {
    icon: 'lock-closed-outline',
    color: '#7C3AED',
    bgColor: '#F3E8FF',
    title: 'Secure Transactions',
    desc: 'Protected Cashfree payment infrastructure keeps user information and order transactions secure and transparent.',
  },
];

export default function Index() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const scrollViewRef = useRef<ScrollView>(null);

  const videoSource = require('../assets/landing_video.mp4');
  const player = useVideoPlayer(videoSource, player => {
    player.loop = true;
    player.muted = true;
    player.play();
  });

  const [isVideoReady, setIsVideoReady] = React.useState(false);

  React.useEffect(() => {
    const sub = player.addListener('statusChange', (payload) => {
      console.log('Video status update:', payload);
    });
    const playSub = player.addListener('playingChange', (payload) => {
      if (payload.isPlaying) setIsVideoReady(true);
    });
    return () => {
      sub.remove();
      playSub.remove();
    };
  }, [player]);

  if (isAuthenticated) {
    const role = normalizeRole(user?.role);
    switch (role) {
      case 'seller':
        return <Redirect href="/(seller)/dashboard" />;
      case 'dealer':
        return <Redirect href="/(dealer)/dashboard" />;
      case 'admin':
        return <Redirect href="/(admin)/dashboard" />;
      case 'buyer':
      default:
        return <Redirect href="/(buyer)/home" />;
    }
  }

  const scrollToHowItWorks = () => {
    scrollViewRef.current?.scrollTo({ y: 720, animated: true });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Background Video Player */}
      <View style={StyleSheet.absoluteFillObject}>
        {!isVideoReady && (
          <Image
            source={require('../assets/splash.png')}
            style={[StyleSheet.absoluteFillObject, { zIndex: 1 }]}
            resizeMode="cover"
          />
        )}
        <VideoView
          player={player}
          style={styles.backgroundVideo}
          nativeControls={false}
          contentFit="cover"
        />
        <View style={styles.videoOverlay} />
      </View>

      {/* Top Navbar Header */}
      <View style={styles.navbar}>
        <View style={styles.logoRow}>
          <Image
            source={require('../assets/icon.png')}
            style={styles.logoIcon}
            resizeMode="contain"
          />
          <View style={styles.logoTextBlock}>
            <Text style={styles.logoTitle}>
              Deals<Text style={{ color: '#C084FC' }}>KB</Text>
            </Text>
            <Text style={styles.logoSubtitle}>Discover More. Choose More. Own More.</Text>
          </View>
        </View>

        <View style={styles.navAuthButtons}>
          <TouchableOpacity style={styles.navLoginBtn} onPress={() => router.push('/(auth)/login')}>
            <Text style={styles.navLoginText}>Login</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navRegisterBtn} onPress={() => router.push('/(auth)/register')}>
            <Text style={styles.navRegisterText}>Register</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView ref={scrollViewRef} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Hero Section Card */}
        <View style={styles.heroCard}>
          <Text style={styles.heroTagline}>— एक नवीन पहाट | एक नई शुरुआत —</Text>
          <Text style={styles.heroTitle}>
            Buy More.{'\n'}
            <Text style={styles.heroTitleHighlight}>Sell More.{'\n'}</Text>
            Own More.
          </Text>
          <Text style={styles.heroDescription}>
            DealsKB is built on <Text style={styles.heroBrandHighlight}>Khareedo Becho</Text> a trusted buy/sell platform where sellers list with confidence and buyers win the best deals on Cars, Bikes, Mobiles & Laptops.
          </Text>

          <View style={styles.heroActionsRow}>
            <TouchableOpacity style={styles.heroPrimaryBtn} onPress={() => router.push('/(auth)/login')}>
              <Text style={styles.heroPrimaryText}>Explore Marketplace</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.heroSecondaryBtn} onPress={scrollToHowItWorks}>
              <Text style={styles.heroSecondaryText}>How It Works</Text>
            </TouchableOpacity>
          </View>

          {/* Pencil Sketch Banner Graphic */}
          <View style={styles.sketchContainer}>
            <Image
              source={require('../assets/pencil_sketch_banner.jpg')}
              style={styles.sketchImage}
              resizeMode="cover"
            />
          </View>
        </View>

        {/* Marketplace Categories with Circular Pencil Sketch Logo Badges */}
        <View style={styles.glassCard}>
          <Text style={styles.sectionHeaderTitle}>Marketplace Categories</Text>
          <View style={styles.categoriesGrid}>
            {CATEGORY_ITEMS.map((cat, index) => (
              <TouchableOpacity
                key={`cat-${cat.type}-${index}`}
                style={styles.categoryCard}
                onPress={() => router.push('/(auth)/login')}
                activeOpacity={0.8}
              >
                <View style={styles.categoryLogoCircle}>
                  <Image
                    source={cat.sketch}
                    style={styles.categoryLogoImage}
                    resizeMode="contain"
                  />
                </View>
                <Text style={styles.categoryName}>{cat.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Simple, Transparent Pricing plans section */}
        <View style={styles.plansSectionContainer}>
          <View style={styles.plansSectionHeader}>
            <View style={styles.plansHeaderBadge}>
              <Text style={styles.plansBadgeText}>PRICING STRUCTURE</Text>
            </View>
            <Text style={styles.plansMainTitle}>
              Simple, Transparent <Text style={{ color: '#C084FC' }}>Pricing</Text>
            </Text>
            <Text style={styles.plansSubTitle}>
              Unlock categories to buy, sell, or manage listings as a seller, buyer, or dealer.
            </Text>
          </View>

          {/* Launch Offer Banner */}
          <View style={styles.launchOfferBanner}>
            <Text style={styles.launchOfferRocket}>🚀</Text>
            <View style={styles.launchOfferTextContainer}>
              <Text style={styles.launchOfferTitle}>Special Dealer Launch Offer — Valid Till 31st August!</Text>
              <Text style={styles.launchOfferSub}>Join before the month end and get upgraded listings limits on all monthly dealer plans permanently.</Text>
            </View>
          </View>

          {/* Pricing scroll view */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.plansScroll}
          >
            {PRICING_PLANS.map((plan, idx) => (
              <View key={`plan-${idx}`} style={styles.planCardMobile}>
                {/* Header */}
                <View style={styles.planCardHeader}>
                  <View style={styles.planCardLogoCircle}>
                    <Image source={plan.image} style={styles.planCardLogoImage} resizeMode="contain" />
                  </View>
                  <Text style={styles.planCardTitle}>{plan.category}</Text>
                </View>

                {/* Info breakdown list */}
                <View style={styles.planRowsContainer}>
                  {/* Seller Fee */}
                  <View style={styles.planRow}>
                    <View style={styles.planRowLabelBlock}>
                      <Text style={styles.planRowLabel}>Seller Fee</Text>
                      <Text style={styles.planRowSublabel}>Per Listing</Text>
                    </View>
                    <Text style={styles.planRowValue}>{plan.seller}</Text>
                  </View>

                  {/* Buyer Pass */}
                  <View style={styles.planRow}>
                    <Text style={styles.planRowLabel}>Buyer Pass (24h)</Text>
                    <Text style={styles.planRowValue}>{plan.buyer}</Text>
                  </View>

                  <View style={styles.planDivider} />

                  {/* Dealer Plan */}
                  <View style={styles.planRow}>
                    <View style={styles.planRowLabelBlock}>
                      <Text style={styles.planRowLabelDealer}>Dealer Plan</Text>
                      <Text style={styles.planRowSublabel}>Monthly Plan</Text>
                    </View>
                    <Text style={styles.planRowValueDealer}>{plan.dealer}</Text>
                  </View>

                  {/* Dealer Benefit Box */}
                  <View style={styles.planDealerLimitBox}>
                    <View style={styles.planLimitHeader}>
                      <Text style={styles.planLimitTitle}>Dealer Limit</Text>
                      <View style={styles.planLimitBadge}>
                        <Text style={styles.planLimitBadgeText}>⚡ Upgrade</Text>
                      </View>
                    </View>

                    {/* Regular Limit */}
                    <View style={styles.planLimitRow}>
                      <Text style={styles.planLimitLabel}>Regular Limit:</Text>
                      <Text style={styles.planLimitValueRegular}>{plan.regularLimit}/mo</Text>
                    </View>

                    {/* Offer Limit */}
                    <View style={styles.planLimitRow}>
                      <Text style={styles.planLimitLabelOffer}>Launch Offer:</Text>
                      <Text style={styles.planLimitValueOffer}>{plan.offerLimit}/mo</Text>
                    </View>
                  </View>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* How It Works */}
        <View style={styles.glassCard}>
          <Text style={styles.sectionHeaderTitle}>How DealsKB Works</Text>

          <View style={styles.stepItem}>
            <View style={[styles.stepBadge, { backgroundColor: '#F5ECDD' }]}>
              <Ionicons name="search-outline" size={20} color="#6B1B71" />
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepHeading}>1. Browse Verified Listings</Text>
              <Text style={styles.stepSubtext}>Explore inspected Cars, Bikes, Mobiles & Laptops listed by verified sellers.</Text>
            </View>
          </View>

          <View style={styles.stepItem}>
            <View style={[styles.stepBadge, { backgroundColor: '#FEF2F2' }]}>
              <Ionicons name="flash-outline" size={20} color="#EF4444" />
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepHeading}>2. Participate in Live Bidding</Text>
              <Text style={styles.stepSubtext}>Join real-time 30-minute countdown auctions with transparent bid increments.</Text>
            </View>
          </View>

          <View style={styles.stepItem}>
            <View style={[styles.stepBadge, { backgroundColor: '#ECFDF5' }]}>
              <Ionicons name="trophy-outline" size={20} color="#2D8F6F" />
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepHeading}>3. Win & Own Best Deals</Text>
              <Text style={styles.stepSubtext}>Secure winning bids starting at 50% listing prices and connect with sellers directly.</Text>
            </View>
          </View>
        </View>

        {/* About Us & Why Choose DealsKB */}
        <View style={styles.glassCard}>
          <View style={styles.aboutHeaderBadge}>
            <Text style={styles.aboutBadgeText}>ABOUT US & WHY CHOOSE US</Text>
          </View>
          <Text style={styles.aboutMainTitle}>
            About <Text style={{ color: '#C084FC' }}>DealsKB</Text>
          </Text>
          <Text style={styles.aboutSubTagline}>— Khareedo Becho Ki Ek Nayi Pehchan —</Text>
          <Text style={styles.aboutParagraph}>
            DealsKB is built on <Text style={{ fontWeight: '700', color: '#F5ECDD' }}>Khareedo Becho</Text>, a trusted marketplace platform designed to provide transparent, fast, and secure live auctions across India.
          </Text>

          <View style={styles.aboutGrid}>
            {ABOUT_FEATURES.map((item, idx) => (
              <View key={`about-feat-${idx}`} style={styles.aboutFeatureCard}>
                <View style={[styles.aboutFeatureIcon, { backgroundColor: item.bgColor }]}>
                  <Ionicons name={item.icon as any} size={22} color={item.color} />
                </View>
                <Text style={styles.aboutFeatureTitle}>{item.title}</Text>
                <Text style={styles.aboutFeatureDesc}>{item.desc}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#1F1A1D' },
  backgroundVideo: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#1F1A1D',
  },
  videoOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 10, 14, 0.25)',
  },
  navbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: 'rgba(31, 26, 29, 0.65)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.2)',
    zIndex: 20,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  logoIcon: {
    width: 36,
    height: 36,
  },
  logoTextBlock: {
    justifyContent: 'center',
  },
  logoTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  logoSubtitle: {
    fontSize: 8,
    fontWeight: '700',
    color: '#D8CFC1',
  },
  navAuthButtons: {
    flexDirection: 'row',
    gap: Spacing.xs + 2,
    alignItems: 'center',
  },
  navLoginBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: BorderRadius.md,
    backgroundColor: 'rgba(245, 236, 221, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  navLoginText: {
    fontSize: FontSizes.caption,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  navRegisterBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: BorderRadius.md,
    backgroundColor: '#6B1B71',
  },
  navRegisterText: {
    fontSize: FontSizes.caption,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
  },
  heroCard: {
    backgroundColor: 'rgba(31, 26, 29, 0.45)',
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    marginBottom: Spacing.lg,
  },
  heroTagline: {
    fontSize: FontSizes.caption,
    fontWeight: '700',
    color: '#F5ECDD',
    marginBottom: Spacing.xs,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFFFFF',
    lineHeight: 34,
    letterSpacing: -0.5,
    marginBottom: Spacing.xs,
  },
  heroTitleHighlight: {
    color: '#C084FC',
  },
  heroDescription: {
    fontSize: FontSizes.bodySmall,
    color: '#E5E0D8',
    lineHeight: 19,
    marginBottom: Spacing.md,
  },
  heroBrandHighlight: {
    fontWeight: '700',
    color: '#F5ECDD',
  },
  heroActionsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  heroPrimaryBtn: {
    backgroundColor: '#6B1B71',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md - 2,
    borderRadius: BorderRadius.md,
  },
  heroPrimaryText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: FontSizes.bodySmall,
  },
  heroSecondaryBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md - 2,
    borderRadius: BorderRadius.md,
  },
  heroSecondaryText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: FontSizes.bodySmall,
  },
  sketchContainer: {
    width: '100%',
    height: 175,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    marginTop: Spacing.xs,
  },
  sketchImage: {
    width: '100%',
    height: '100%',
  },
  glassCard: {
    backgroundColor: 'rgba(31, 26, 29, 0.45)',
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    marginBottom: Spacing.lg,
    gap: Spacing.md,
  },
  sectionHeaderTitle: {
    fontSize: FontSizes.h4,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: Spacing.xs,
  },
  categoriesGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryCard: {
    width: '23%',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    gap: Spacing.xs,
  },
  categoryLogoCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 4,
    borderWidth: 1,
    borderColor: '#D8CFC1',
  },
  categoryLogoImage: {
    width: 38,
    height: 38,
  },
  categoryName: {
    fontSize: FontSizes.caption - 1,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  stepItem: {
    flexDirection: 'row',
    gap: Spacing.md,
    alignItems: 'flex-start',
  },
  stepBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepContent: {
    flex: 1,
  },
  stepHeading: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  stepSubtext: {
    fontSize: FontSizes.caption,
    color: '#D8CFC1',
    marginTop: 2,
    lineHeight: 16,
  },
  aboutHeaderBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#6B1B71',
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  aboutBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  aboutMainTitle: {
    fontSize: FontSizes.h2,
    fontWeight: '900',
    color: '#FFFFFF',
    marginTop: Spacing.xs,
  },
  aboutSubTagline: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '700',
    color: '#B2772D',
  },
  aboutParagraph: {
    fontSize: FontSizes.bodySmall,
    color: '#E5E0D8',
    lineHeight: 19,
  },
  aboutGrid: {
    gap: Spacing.md,
    marginTop: Spacing.xs,
  },
  aboutFeatureCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    gap: Spacing.xs,
  },
  aboutFeatureIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
  },
  aboutFeatureTitle: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  aboutFeatureDesc: {
    fontSize: FontSizes.caption,
    color: '#D8CFC1',
    lineHeight: 17,
  },
  plansSectionContainer: {
    marginBottom: Spacing.lg,
  },
  plansSectionHeader: {
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  plansHeaderBadge: {
    backgroundColor: '#FAF6EA',
    borderWidth: 2,
    borderColor: '#1F1A1D',
    borderRadius: 12,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    marginBottom: Spacing.sm,
    shadowColor: '#1F1A1D',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  plansBadgeText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#1F1A1D',
    letterSpacing: 1.5,
  },
  plansMainTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },
  plansSubTitle: {
    fontSize: FontSizes.bodySmall,
    color: '#D8CFC1',
    textAlign: 'center',
    paddingHorizontal: Spacing.lg,
    lineHeight: 18,
  },
  launchOfferBanner: {
    backgroundColor: '#FEF3C7',
    borderWidth: 2,
    borderColor: '#1F1A1D',
    borderRadius: 20,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
    shadowColor: '#F59E0B',
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  launchOfferRocket: {
    fontSize: 24,
  },
  launchOfferTextContainer: {
    flex: 1,
  },
  launchOfferTitle: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '900',
    color: '#D97706',
  },
  launchOfferSub: {
    fontSize: FontSizes.caption,
    fontWeight: '700',
    color: '#78350F',
    marginTop: 2,
  },
  plansScroll: {
    paddingVertical: Spacing.sm,
    paddingRight: Spacing.lg,
  },
  planCardMobile: {
    width: 270,
    backgroundColor: '#FFFFFF',
    borderWidth: 3,
    borderColor: '#1F1A1D',
    borderRadius: 24,
    padding: Spacing.lg,
    marginRight: Spacing.md,
    shadowColor: '#1F1A1D',
    shadowOffset: { width: 6, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 6,
  },
  planCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  planCardLogoCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#1F1A1D',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    shadowColor: '#1F1A1D',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  planCardLogoImage: {
    width: 32,
    height: 32,
  },
  planCardTitle: {
    fontSize: FontSizes.body,
    fontWeight: '900',
    color: '#1F1A1D',
  },
  planRowsContainer: {
    borderTopWidth: 2.5,
    borderTopColor: '#1F1A1D',
    paddingTop: Spacing.md,
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  planRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  planRowLabelBlock: {
    flexDirection: 'column',
  },
  planRowLabel: {
    fontSize: FontSizes.bodySmall,
    color: '#8B8278',
    fontWeight: '700',
  },
  planRowSublabel: {
    fontSize: 9,
    color: '#9CA3AF',
    fontWeight: '700',
  },
  planRowValue: {
    fontSize: FontSizes.body,
    color: '#1F1A1D',
    fontWeight: '900',
  },
  planRowLabelDealer: {
    fontSize: FontSizes.bodySmall,
    color: '#6B1B71',
    fontWeight: '900',
  },
  planRowValueDealer: {
    fontSize: FontSizes.body,
    color: '#6B1B71',
    fontWeight: '900',
  },
  planDivider: {
    height: 2,
    backgroundColor: '#1F1A1D',
    marginVertical: 2,
  },
  planDealerLimitBox: {
    backgroundColor: '#FFFDF5',
    borderWidth: 2,
    borderColor: '#B2772D',
    borderStyle: 'dashed',
    borderRadius: 16,
    padding: Spacing.sm + 2,
    gap: 4,
    shadowColor: '#B2772D',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  planLimitHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1.5,
    borderBottomColor: '#B2772D',
    paddingBottom: 4,
    marginBottom: 4,
    borderStyle: 'dashed',
  },
  planLimitTitle: {
    fontSize: 9,
    fontWeight: '900',
    color: '#B2772D',
    textTransform: 'uppercase',
  },
  planLimitBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
  },
  planLimitBadgeText: {
    fontSize: 8,
    fontWeight: '900',
    color: '#D97706',
    textTransform: 'uppercase',
  },
  planLimitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  planLimitLabel: {
    fontSize: FontSizes.caption,
    color: '#8B8278',
    fontWeight: '700',
  },
  planLimitLabelOffer: {
    fontSize: FontSizes.caption,
    color: '#1F1A1D',
    fontWeight: '900',
  },
  planLimitValueRegular: {
    fontSize: FontSizes.caption,
    color: '#8B8278',
    fontWeight: '700',
    textDecorationLine: 'line-through',
  },
  planLimitValueOffer: {
    fontSize: FontSizes.caption,
    color: '#D97706',
    fontWeight: '900',
  },
});
