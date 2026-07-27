import React, { useState } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, FontSizes, Shadows } from '../../constants/theme';
import { formatINR } from '../../utils/format';
import { getCategoryColor } from '../../utils/helpers';
import { useAuthStore } from '../../store/authStore';
import { useWishlistStore } from '../../store/wishlistStore';
import type { Product } from '../../types';

interface ProductCardProps {
  product: Product;
  onPress: () => void;
  compact?: boolean;
}

const safeParseJSON = (jsonStr: any, fallback: any = {}) => {
  if (!jsonStr) return fallback;
  if (typeof jsonStr === 'object') return jsonStr;
  try {
    return JSON.parse(jsonStr);
  } catch {
    return fallback;
  }
};

export const ProductCard: React.FC<ProductCardProps> = ({ product, onPress, compact = false }) => {
  const user = useAuthStore((s) => s.user);
  const categoryColor = getCategoryColor(product.product_type);
  const photo = product.photos?.[0];
  
  const productId = product.product_id ?? product.id ?? '';
  const { wishlist, toggleWishlist } = useWishlistStore();
  const isFavorite = wishlist.includes(String(productId));

  // Elite listings are live listings or explicitly marked as featured
  const isElite = !!product.is_featured || !!product.featured || product.status === 'live';
  const isFeatured = !!product.is_featured || !!product.featured || product.status === 'live';

  const handleCallPress = (e: any) => {
    e.stopPropagation();
    const phoneNumber = product.seller_mobile || product.seller_phone || '1234567890';
    Linking.openURL(`tel:${phoneNumber}`).catch(() => {});
  };

  const toggleFavorite = (e: any) => {
    e.stopPropagation();
    if (productId) {
      toggleWishlist(String(productId));
    }
  };

  const renderSubDetails = () => {
    const specs = safeParseJSON(product.specifications);
    const parts = [];

    if (product.product_type === 'car' || product.product_type === 'bike') {
      if (specs.year) parts.push(specs.year);
      if (specs.km_driven) {
        const kms = Number(specs.km_driven);
        parts.push(isNaN(kms) ? `${specs.km_driven}` : `${kms.toLocaleString()} km`);
      }
    } else {
      if (specs.ram) parts.push(`${specs.ram} RAM`);
      if (specs.storage) parts.push(`${specs.storage} Disk`);
    }

    if (parts.length === 0) return null;

    return (
      <Text style={styles.subDetails} numberOfLines={1}>
        {parts.join(' - ')}
      </Text>
    );
  };

  // Format price prominently
  const displayPrice = product.status === 'live' && product.current_bid 
    ? product.current_bid 
    : product.expected_price;

  return (
    <TouchableOpacity 
      style={[
        styles.card, 
        compact && styles.cardCompact, 
        isElite ? styles.cardElite : styles.cardNormal,
        Shadows.base
      ]} 
      onPress={onPress} 
      activeOpacity={0.7}
    >
      <View style={styles.imageContainer}>
        {photo ? (
          <Image source={{ uri: photo }} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={[styles.imagePlaceholder, { backgroundColor: categoryColor + '15' }]}>
            <Ionicons name="image-outline" size={40} color={categoryColor} />
          </View>
        )}
        
        {/* Featured Badge at top-left of image */}
        {isFeatured && (
          <View style={styles.featuredBadge}>
            <Text style={styles.featuredText}>FEATURED</Text>
          </View>
        )}

        {/* Elite Badge at top-right of image */}
        {isElite && (
          <View style={styles.eliteBadge}>
            <Text style={styles.eliteText}>👑 ELITE</Text>
          </View>
        )}

        {/* Wishlist button below Elite Badge (or top-right if not Elite) */}
        <TouchableOpacity 
          style={[
            styles.wishlistBtn, 
            isElite ? { top: 28 } : { top: Spacing.xs }
          ]} 
          onPress={toggleFavorite} 
          activeOpacity={0.8}
        >
          <Ionicons 
            name={isFavorite ? "heart" : "heart-outline"} 
            size={16} 
            color={isFavorite ? Colors.error : Colors.text} 
          />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {/* Title */}
        <Text style={styles.title} numberOfLines={1}>
          {product.title}
        </Text>

        {/* Description */}
        <Text style={styles.descriptionText} numberOfLines={2}>
          {product.description}
        </Text>

        {/* Sub-details (Year/KM or RAM/Disk) */}
        {renderSubDetails()}

        {/* Location row */}
        <View style={styles.footerRow}>
          <View style={styles.locationContainer}>
            <Ionicons name="location-outline" size={12} color="#8B8278" />
            <Text style={styles.locationText} numberOfLines={1}>
              {String(product.location || product.city || product.specifications?.city || 'PUNE').toUpperCase()}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    marginBottom: Spacing.sm,
  },
  cardCompact: {
    flex: 1,
  },
  cardElite: {
    borderColor: '#2563EB', // Blue border for Elite ads
  },
  cardNormal: {
    borderColor: '#E5E7EB', // Light grey border for regular ads
  },
  imageContainer: {
    height: 145,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  featuredBadge: {
    position: 'absolute',
    top: Spacing.xs,
    left: Spacing.xs,
    backgroundColor: '#FCD34D', // Yellow matching screenshot
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    zIndex: 2,
  },
  featuredText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#1F1A1D',
  },
  eliteBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: '#004B93', // Royal blue matching screenshot
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderBottomLeftRadius: 6,
    zIndex: 2,
  },
  eliteText: {
    color: '#FFFFFF',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  wishlistBtn: {
    position: 'absolute',
    right: Spacing.xs,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 3,
    // Subtle shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 1.5,
    elevation: 2,
  },
  content: {
    padding: 10,
    gap: 4,
  },
  priceText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1F1A1D',
  },
  descriptionText: {
    fontSize: 11,
    color: '#6B7280',
    lineHeight: 15,
  },
  title: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '700',
    color: '#1F1A1D',
  },
  subDetails: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 1,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    flex: 1,
    paddingRight: 4,
  },
  locationText: {
    fontSize: 10,
    color: '#6B7280',
    fontWeight: '500',
  },
  callBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#004B93', // Blue matching screenshot
    justifyContent: 'center',
    alignItems: 'center',
  },
});
