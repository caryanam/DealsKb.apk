import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, FontSizes, BorderRadius, Spacing } from '../../constants/theme';
import { getStatusColor, getStatusBgColor } from '../../utils/helpers';
import { capitalize } from '../../utils/format';

interface StatusChipProps {
  status: string;
  size?: 'sm' | 'md';
}

export const StatusChip: React.FC<StatusChipProps> = ({ status, size = 'sm' }) => {
  const color = getStatusColor(status);
  const bgColor = getStatusBgColor(status);

  return (
    <View style={[styles.chip, { backgroundColor: bgColor }, size === 'md' && styles.chipMd]}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[styles.text, { color }, size === 'md' && styles.textMd]}>
        {capitalize(status)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    gap: 4,
    alignSelf: 'flex-start',
  },
  chipMd: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  text: {
    fontSize: FontSizes.caption,
    fontWeight: '600',
  },
  textMd: {
    fontSize: FontSizes.bodySmall,
  },
});
