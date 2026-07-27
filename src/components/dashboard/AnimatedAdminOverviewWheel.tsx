import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  LayoutChangeEvent,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withDelay,
  withSequence,
  interpolate,
  runOnJS,
} from 'react-native-reanimated';
import Svg, { Circle, Line } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSizes, Shadows } from '../../constants/theme';

export interface MetricItem {
  id: string;
  label: string;
  value: number;
  icon: keyof typeof Ionicons.glyphMap;
  angle: number; // angle in degrees
  colour?: string;
  onPress?: () => void;
}

export interface AnimatedAdminOverviewWheelProps {
  metrics?: MetricItem[];
  analytics?: {
    total_users?: number;
    total_buyers?: number;
    total_sellers?: number;
    rejected_listings?: number;
    approved_listings?: number;
    pending_listings?: number;
  } | null;
  radius?: number;
  initialExpanded?: boolean;
  onMetricPress?: (id: string) => void;
}

export type MenuState = 'collapsed' | 'opening' | 'expanded' | 'closing';

export function AnimatedAdminOverviewWheel({
  metrics,
  analytics,
  radius: customRadius,
  initialExpanded = false,
  onMetricPress,
}: AnimatedAdminOverviewWheelProps) {
  const [menuState, setMenuState] = useState<MenuState>(
    initialExpanded ? 'expanded' : 'collapsed'
  );
  const [containerSize, setContainerSize] = useState({ width: 0, height: 280 });

  // Reanimated Shared Values
  const expansion = useSharedValue(initialExpanded ? 1 : 0);
  const hubScale = useSharedValue(1);
  const hubRotation = useSharedValue(0);

  // Staggered animated values for each of the 6 segment nodes
  const nodeAnims = [
    useSharedValue(initialExpanded ? 1 : 0),
    useSharedValue(initialExpanded ? 1 : 0),
    useSharedValue(initialExpanded ? 1 : 0),
    useSharedValue(initialExpanded ? 1 : 0),
    useSharedValue(initialExpanded ? 1 : 0),
    useSharedValue(initialExpanded ? 1 : 0),
  ];

  // Default metric configuration matching Option 5 sketch
  const defaultMetrics: MetricItem[] = [
    {
      id: 'users',
      label: 'Users',
      value: analytics?.total_users ?? 16,
      icon: 'people-outline',
      angle: 240, // top-left
    },
    {
      id: 'buyers',
      label: 'Buyers',
      value: analytics?.total_buyers ?? 11,
      icon: 'person-outline',
      angle: 300, // top-right
    },
    {
      id: 'sellers',
      label: 'Sellers',
      value: analytics?.total_sellers ?? 3,
      icon: 'shield-checkmark-outline',
      angle: 0, // right
    },
    {
      id: 'rejected',
      label: 'Rejected',
      value: analytics?.rejected_listings ?? 0,
      icon: 'close-circle-outline',
      angle: 60, // bottom-right
    },
    {
      id: 'approved',
      label: 'Approved',
      value: analytics?.approved_listings ?? 4,
      icon: 'checkmark-circle-outline',
      angle: 120, // bottom-left
    },
    {
      id: 'pending',
      label: 'Pending',
      value: analytics?.pending_listings ?? 4,
      icon: 'clipboard-outline',
      angle: 180, // left
    },
  ];

  const activeMetrics = metrics || defaultMetrics;

  // Dynamic layout calculation for radius
  const calculatedRadius =
    customRadius || Math.min(containerSize.width * 0.32, 108);

  const handleStateChange = (nextState: MenuState) => {
    setMenuState(nextState);
  };

  // Toggle expand / collapse radial menu
  const toggleMenu = () => {
    if (menuState === 'opening' || menuState === 'closing') return;

    if (menuState === 'collapsed') {
      setMenuState('opening');

      // Central Hub pulse scale & rotation feedback
      hubScale.value = withSequence(
        withTiming(1.15, { duration: 150 }),
        withSpring(1, { damping: 8, stiffness: 120 })
      );
      hubRotation.value = withSpring(180, { damping: 10, stiffness: 90 });

      // Staggered spring expansion for the 6 segment nodes
      expansion.value = withSpring(1, { damping: 10, stiffness: 80 });

      activeMetrics.forEach((_, idx) => {
        nodeAnims[idx].value = withDelay(
          idx * 45,
          withSpring(1, { damping: 10, stiffness: 80 })
        );
      });

      // Update state to expanded after animation
      setTimeout(() => {
        setMenuState('expanded');
      }, 450);
    } else {
      setMenuState('closing');

      // Return hub to normal scale & rotation
      hubScale.value = withSpring(1, { damping: 10 });
      hubRotation.value = withSpring(0, { damping: 10 });

      // Staggered collapse back to center hub
      expansion.value = withSpring(0, { damping: 12, stiffness: 90 });

      activeMetrics.forEach((_, idx) => {
        const reverseIdx = activeMetrics.length - 1 - idx;
        nodeAnims[reverseIdx].value = withDelay(
          idx * 35,
          withSpring(0, { damping: 12, stiffness: 90 })
        );
      });

      setTimeout(() => {
        setMenuState('collapsed');
      }, 400);
    }
  };

  const handleLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setContainerSize({ width, height });
    }
  };

  // Central Hub Animated Style
  const hubAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: hubScale.value },
        { rotate: `${hubRotation.value}deg` },
      ],
    };
  });

  return (
    <View style={styles.container} onLayout={handleLayout}>
      {/* Background Donut Dividing Lines */}
      {activeMetrics.map((item, idx) => {
        const angleRad = (item.angle * Math.PI) / 180;
        const targetX = calculatedRadius * Math.cos(angleRad);
        const targetY = calculatedRadius * Math.sin(angleRad);
        const spokeWidth = Math.sqrt(targetX * targetX + targetY * targetY);

        const nodeAnim = nodeAnims[idx] || expansion;

        const spokeStyle = useAnimatedStyle(() => {
          return {
            width: spokeWidth,
            opacity: interpolate(nodeAnim.value, [0, 0.3, 1], [0, 0.4, 1]),
            transform: [
              { rotate: `${item.angle}deg` },
              { scaleX: nodeAnim.value },
            ],
          };
        });

        return (
          <Animated.View
            key={`spoke-${item.id}`}
            pointerEvents="none"
            style={[styles.spokeChannel, spokeStyle]}
          >
            <View style={styles.spokeLineTop} />
            <View style={styles.spokeLineBottom} />
          </Animated.View>
        );
      })}

      {/* 6 Radial Segment Nodes */}
      {activeMetrics.map((item, idx) => {
        const angleRad = (item.angle * Math.PI) / 180;
        const targetX = calculatedRadius * Math.cos(angleRad);
        const targetY = calculatedRadius * Math.sin(angleRad);

        const nodeAnim = nodeAnims[idx] || expansion;

        const nodeStyle = useAnimatedStyle(() => {
          return {
            transform: [
              { translateX: targetX * nodeAnim.value },
              { translateY: targetY * nodeAnim.value },
              { scale: interpolate(nodeAnim.value, [0, 0.3, 1], [0.3, 0.6, 1]) },
              { rotate: `${interpolate(nodeAnim.value, [0, 1], [-45, 0])}deg` },
            ],
            opacity: interpolate(nodeAnim.value, [0, 0.2, 1], [0, 0.4, 1]),
            zIndex: menuState === 'expanded' ? 15 : 1,
          };
        });

        const isTouchable = menuState === 'expanded';

        return (
          <Animated.View
            key={`node-${item.id}`}
            pointerEvents={isTouchable ? 'auto' : 'none'}
            style={[styles.nodeCardAnimated, nodeStyle]}
          >
            <TouchableOpacity
              style={styles.nodeInnerCircle}
              activeOpacity={0.75}
              disabled={!isTouchable}
              onPress={() => {
                if (item.onPress) item.onPress();
                if (onMetricPress) onMetricPress(item.id);
              }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel={`${item.label} metric count: ${item.value}`}
            >
              <Ionicons name={item.icon} size={18} color="#1F1A1D" />
              <Text style={styles.nodeLabel}>{item.label}</Text>
              <Text style={styles.nodeValue}>{item.value}</Text>
            </TouchableOpacity>
          </Animated.View>
        );
      })}

      {/* Fixed Central Storefront / "OVERVIEW" Button */}
      <Animated.View style={[styles.centralHub, Shadows.base, hubAnimatedStyle]}>
        <TouchableOpacity
          style={styles.centralHubTouch}
          activeOpacity={0.85}
          onPress={toggleMenu}
          hitSlop={{ top: 16, bottom: 16, left: 16, right: 16 }}
          accessibilityRole="button"
          accessibilityLabel={
            menuState === 'expanded'
              ? 'Collapse Admin Overview Wheel'
              : 'Expand Admin Overview Wheel'
          }
        >
          <Text style={styles.centralHubText}>OVERVIEW</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 280,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    position: 'relative',
  },
  centralHub: {
    width: 104,
    height: 104,
    borderRadius: 52,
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
    borderRadius: 49,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#1F1A1D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  centralHubText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#1F1A1D',
    letterSpacing: 1,
    textAlign: 'center',
  },
  spokeChannel: {
    position: 'absolute',
    height: 12,
    justifyContent: 'space-between',
    top: 134, // exact center of 280px container height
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
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#FAF6EA',
    borderWidth: 2,
    borderColor: '#1F1A1D',
    padding: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nodeInnerCircle: {
    width: '100%',
    height: '100%',
    borderRadius: 35,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#1F1A1D',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 1,
  },
  nodeLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: '#524B46',
    marginTop: 1,
  },
  nodeValue: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '900',
    color: '#1F1A1D',
    lineHeight: 15,
  },
});
