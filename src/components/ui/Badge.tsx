import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, FontSizes } from '../../constants/theme';

interface BadgeProps {
  count: number;
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({ count, size = 'sm' }) => {
  if (count <= 0) return null;
  const displayCount = count > 99 ? '99+' : count.toString();

  return (
    <View style={[styles.badge, size === 'md' && styles.badgeMd]}>
      <Text style={[styles.text, size === 'md' && styles.textMd]}>{displayCount}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    backgroundColor: Colors.error,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeMd: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
  },
  text: {
    color: Colors.textInverse,
    fontSize: FontSizes.tiny,
    fontWeight: '700',
  },
  textMd: {
    fontSize: FontSizes.caption,
  },
});
