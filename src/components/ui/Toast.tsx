import React, { useEffect, useRef } from 'react';
import { Animated, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, FontSizes, Shadows } from '../../constants/theme';
import { useToastStore } from '../../store/toastStore';

export const Toast: React.FC = () => {
  const { message, type, visible, hideToast } = useToastStore();
  const translateY = useRef(new Animated.Value(-100)).current;
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (visible) {
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        tension: 80,
        friction: 10,
      }).start();
    } else {
      Animated.timing(translateY, {
        toValue: -100,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  const config = {
    success: { icon: 'checkmark-circle' as const, bg: Colors.success, color: '#fff' },
    error: { icon: 'close-circle' as const, bg: Colors.error, color: '#fff' },
    info: { icon: 'information-circle' as const, bg: Colors.info, color: '#fff' },
    warning: { icon: 'warning' as const, bg: Colors.warning, color: '#fff' },
  };

  const { icon, bg, color } = config[type] || config.info;

  return (
    <Animated.View
      style={[
        styles.container,
        { backgroundColor: bg, top: insets.top + 8, transform: [{ translateY }] },
        Shadows.md,
      ]}
      pointerEvents={visible ? 'auto' : 'none'}
    >
      <Ionicons name={icon} size={22} color={color} />
      <Text style={[styles.message, { color }]} numberOfLines={2}>{message}</Text>
      <TouchableOpacity onPress={hideToast}>
        <Ionicons name="close" size={20} color={color} />
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: Spacing.base,
    right: Spacing.base,
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
    zIndex: 9999,
  },
  message: {
    flex: 1,
    fontSize: FontSizes.bodySmall,
    fontWeight: '500',
  },
});
