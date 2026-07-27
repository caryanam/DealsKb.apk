import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  LayoutChangeEvent,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSizes, Shadows } from '../../constants/theme';

export interface StatMenuItem {
  id: string;
  label: string;
  value: number;
  icon: keyof typeof Ionicons.glyphMap;
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}

export interface AnimatedDashboardStatsMenuProps {
  stats: {
    total: number;
    pending: number;
    approved: number;
    live: number;
  };
  onSelectStat?: (statId: string) => void;
}

export function AnimatedDashboardStatsMenu({ stats, onSelectStat }: AnimatedDashboardStatsMenuProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const isAnimating = useRef(false);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 250 });

  // Staggered animated values for each node: 0 = collapsed behind center, 1 = fully expanded
  const nodeAnims = useRef([
    new Animated.Value(0), // Total (top-left)
    new Animated.Value(0), // Pending (top-right)
    new Animated.Value(0), // Approved (bottom-left)
    new Animated.Value(0), // Live (bottom-right)
  ]).current;

  // Central hub icon scale and rotation animation
  const hubAnim = useRef(new Animated.Value(0)).current;

  const menuItems: StatMenuItem[] = [
    {
      id: 'total',
      label: 'Total',
      value: stats.total,
      icon: 'layers-outline',
      position: 'top-left',
    },
    {
      id: 'pending',
      label: 'Pending',
      value: stats.pending,
      icon: 'time-outline',
      position: 'top-right',
    },
    {
      id: 'approved',
      label: 'Approved',
      value: stats.approved,
      icon: 'checkmark-circle-outline',
      position: 'bottom-left',
    },
    {
      id: 'live',
      label: 'Live',
      value: stats.live,
      icon: 'radio-outline',
      position: 'bottom-right',
    },
  ];

  const toggleMenu = () => {
    if (isAnimating.current) return;
    isAnimating.current = true;

    if (!isExpanded) {
      setIsExpanded(true);
      Animated.parallel([
        Animated.spring(hubAnim, {
          toValue: 1,
          friction: 6,
          tension: 45,
          useNativeDriver: true,
        }),
        Animated.stagger(
          50,
          nodeAnims.map((anim) =>
            Animated.spring(anim, {
              toValue: 1,
              friction: 6,
              tension: 50,
              useNativeDriver: true,
            })
          )
        ),
      ]).start(() => {
        isAnimating.current = false;
      });
    } else {
      Animated.parallel([
        Animated.spring(hubAnim, {
          toValue: 0,
          friction: 7,
          tension: 60,
          useNativeDriver: true,
        }),
        Animated.stagger(
          40,
          [...nodeAnims].reverse().map((anim) =>
            Animated.spring(anim, {
              toValue: 0,
              friction: 7,
              tension: 60,
              useNativeDriver: true,
            })
          )
        ),
      ]).start(() => {
        setIsExpanded(false);
        isAnimating.current = false;
      });
    }
  };

  const handleLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setContainerSize({ width, height });
    }
  };

  // Calculate dynamic radial offsets based on container width
  const responsiveX = Math.min(containerSize.width * 0.28, 100);
  const responsiveY = 72;

  const offsets: Record<string, { x: number; y: number }> = {
    'top-left': { x: -responsiveX, y: -responsiveY },
    'top-right': { x: responsiveX, y: -responsiveY },
    'bottom-left': { x: -responsiveX, y: responsiveY },
    'bottom-right': { x: responsiveX, y: responsiveY },
  };

  // Hub rotation feedback (0 to 360deg)
  const hubRotation = hubAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const hubScale = hubAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 1.12, 1],
  });

  return (
    <View style={styles.container} onLayout={handleLayout}>
      {/* Double-Line Connecting Spokes */}
      {menuItems.map((item, index) => {
        const anim = nodeAnims[index];
        const offset = offsets[item.position];
        const spokeWidth = Math.sqrt(offset.x * offset.x + offset.y * offset.y);
        const angleRad = Math.atan2(offset.y, offset.x);
        const angleDeg = `${(angleRad * 180) / Math.PI}deg`;

        const spokeOpacity = anim.interpolate({
          inputRange: [0, 0.4, 1],
          outputRange: [0, 0.5, 1],
        });

        const spokeScaleX = anim.interpolate({
          inputRange: [0, 1],
          outputRange: [0, 1],
        });

        return (
          <Animated.View
            key={`spoke-${item.id}`}
            pointerEvents="none"
            style={[
              styles.spokeChannel,
              {
                width: spokeWidth,
                transform: [
                  { rotate: angleDeg },
                  { scaleX: spokeScaleX },
                ],
                opacity: spokeOpacity,
              },
            ]}
          >
            <View style={styles.spokeLineTop} />
            <View style={styles.spokeLineBottom} />
          </Animated.View>
        );
      })}

      {/* 4 Radial Status Options */}
      {menuItems.map((item, index) => {
        const anim = nodeAnims[index];
        const offset = offsets[item.position];

        const translateX = anim.interpolate({
          inputRange: [0, 1],
          outputRange: [0, offset.x],
        });

        const translateY = anim.interpolate({
          inputRange: [0, 1],
          outputRange: [0, offset.y],
        });

        const scale = anim.interpolate({
          inputRange: [0, 0.3, 1],
          outputRange: [0, 0.6, 1],
        });

        const opacity = anim.interpolate({
          inputRange: [0, 0.2, 1],
          outputRange: [0, 0.4, 1],
        });

        return (
          <Animated.View
            key={`node-${item.id}`}
            pointerEvents={isExpanded ? 'auto' : 'none'}
            style={[
              styles.nodeCardAnimated,
              {
                transform: [{ translateX }, { translateY }, { scale }],
                opacity,
                zIndex: isExpanded ? 15 : 1,
              },
            ]}
          >
            <TouchableOpacity
              style={styles.nodeInnerCircle}
              activeOpacity={0.75}
              disabled={!isExpanded}
              onPress={() => onSelectStat && onSelectStat(item.id)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel={`${item.label} listings count: ${item.value}`}
            >
              <Ionicons name={item.icon} size={20} color="#1F1A1D" />
              <Text style={styles.nodeValue}>{item.value}</Text>
              <Text style={styles.nodeLabel}>{item.label}</Text>
            </TouchableOpacity>
          </Animated.View>
        );
      })}

      {/* Fixed Central Storefront Hub Button */}
      <Animated.View style={[styles.centralHub, Shadows.base, { transform: [{ scale: hubScale }] }]}>
        <TouchableOpacity
          style={styles.centralHubTouch}
          activeOpacity={0.85}
          onPress={toggleMenu}
          hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
          accessibilityRole="button"
          accessibilityLabel={isExpanded ? 'Collapse Seller Statistics Menu' : 'Expand Seller Statistics Menu'}
        >
          <Animated.View style={{ transform: [{ rotate: hubRotation }] }}>
            <Ionicons
              name="storefront-outline"
              size={32}
              color="#1F1A1D"
            />
          </Animated.View>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 250,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    position: 'relative',
  },
  centralHub: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#FAF6EA',
    borderWidth: 2,
    borderColor: '#1F1A1D',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 25,
    padding: 3,
  },
  centralHubTouch: {
    width: '100%',
    height: '100%',
    borderRadius: 35,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#1F1A1D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  spokeChannel: {
    position: 'absolute',
    height: 14,
    justifyContent: 'space-between',
    top: 118,
    left: '50%',
    transformOrigin: 'left center',
    zIndex: 2,
  },
  spokeLineTop: {
    width: '100%',
    height: 1.5,
    backgroundColor: '#1F1A1D',
  },
  spokeLineBottom: {
    width: '100%',
    height: 1.5,
    backgroundColor: '#1F1A1D',
  },
  nodeCardAnimated: {
    position: 'absolute',
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: '#FAF6EA',
    borderWidth: 2,
    borderColor: '#1F1A1D',
    padding: 3,
    justifyContent: 'center',
    alignItems: 'center',
    top: 84,
  },
  nodeInnerCircle: {
    width: '100%',
    height: '100%',
    borderRadius: 38,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#1F1A1D',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 1,
  },
  nodeValue: {
    fontSize: FontSizes.body,
    fontWeight: '900',
    color: '#1F1A1D',
    lineHeight: 18,
  },
  nodeLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#524B46',
  },
});
