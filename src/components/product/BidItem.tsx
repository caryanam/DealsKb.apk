import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Spacing, FontSizes, BorderRadius } from '../../constants/theme';
import { formatINR, formatRelativeTime } from '../../utils/format';
import { Avatar } from '../ui/Avatar';
import type { Bid } from '../../types';

interface BidItemProps {
  bid: Bid;
  isHighest?: boolean;
  rank?: number;
}

const getInitials = (name?: string): string => {
  if (!name) return 'B';
  const clean = name.trim();
  if (clean.length === 0) return 'B';
  const parts = clean.split(/\s+/);
  if (parts.length >= 2) {
    const first = parts[0][0] || '';
    const last = parts[parts.length - 1][0] || '';
    return (first + last).toUpperCase();
  }
  return clean[0].toUpperCase();
};

export const BidItem: React.FC<BidItemProps> = ({ bid, isHighest = false, rank }) => {
  const themeColor = isHighest ? '#2E7D32' : '#D32F2F';
  const bgColor = isHighest ? '#E8F5E9' : '#FFF5F5';
  const displayName = getInitials(bid.user_name);

  return (
    <View style={[styles.container, { backgroundColor: bgColor }, isHighest && styles.containerHighest]}>
      <View style={styles.left}>
        {rank !== undefined && (
          <View style={[styles.rank, { backgroundColor: themeColor }]}>
            <Text style={styles.rankText}>#{rank}</Text>
          </View>
        )}
        <Avatar name={displayName} size={36} />
        <View>
          <Text style={styles.name}>{displayName}</Text>
          <Text style={styles.time}>{formatRelativeTime(bid.created_at)}</Text>
        </View>
      </View>
      <Text style={[styles.amount, { color: themeColor }, isHighest && styles.amountHighest]}>
        {formatINR(bid.amount)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  containerHighest: {
    backgroundColor: Colors.primaryLight,
    borderRadius: BorderRadius.md,
    borderBottomWidth: 0,
    marginBottom: Spacing.sm,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  rank: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.borderLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rankHighest: {
    backgroundColor: Colors.primary,
  },
  rankText: {
    fontSize: FontSizes.tiny,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  name: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '600',
    color: Colors.text,
  },
  time: {
    fontSize: FontSizes.caption,
    color: Colors.textTertiary,
  },
  amount: {
    fontSize: FontSizes.body,
    fontWeight: '700',
    color: Colors.text,
  },
  amountHighest: {
    color: Colors.primary,
    fontSize: FontSizes.h4,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});
