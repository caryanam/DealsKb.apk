import React from 'react';
import { Text, StyleSheet, TextStyle } from 'react-native';
import { Colors, FontSizes } from '../../constants/theme';
import { formatINR } from '../../utils/format';

interface INRPriceProps {
  amount: number | undefined | null;
  style?: TextStyle;
  size?: 'sm' | 'md' | 'lg';
}

export const INRPrice: React.FC<INRPriceProps> = ({ amount, style, size = 'md' }) => {
  return (
    <Text style={[styles.base, styles[size], style]}>
      {formatINR(amount)}
    </Text>
  );
};

const styles = StyleSheet.create({
  base: {
    fontWeight: '700',
    color: Colors.primary,
  },
  sm: {
    fontSize: FontSizes.bodySmall,
  },
  md: {
    fontSize: FontSizes.h4,
  },
  lg: {
    fontSize: FontSizes.h2,
  },
});
