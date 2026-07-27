import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Spacing, FontSizes, BorderRadius } from '../../constants/theme';
import { formatTimer } from '../../utils/format';

interface AuctionTimerProps {
  timeRemaining: number;
  isLive?: boolean;
}

export const AuctionTimer: React.FC<AuctionTimerProps> = ({ timeRemaining, isLive = true }) => {
  const timerStr = formatTimer(timeRemaining);
  const isUrgent = timeRemaining <= 60;
  const parts = timerStr.split(':');

  return (
    <View style={[styles.container, isUrgent && styles.containerUrgent]}>
      {isLive && (
        <View style={styles.liveRow}>
          <View style={[styles.liveIndicator, isUrgent && styles.liveIndicatorUrgent]} />
          <Text style={[styles.liveLabel, isUrgent && styles.textUrgent]}>LIVE AUCTION</Text>
        </View>
      )}
      <View style={styles.timerRow}>
        {parts.map((part, index) => (
          <React.Fragment key={`timer-part-${index}`}>
            {index > 0 && <Text style={[styles.separator, isUrgent && styles.textUrgent]}>:</Text>}
            <View style={[styles.digitBox, isUrgent && styles.digitBoxUrgent]}>
              <Text style={styles.digit}>{part}</Text>
            </View>
          </React.Fragment>
        ))}
      </View>
      <Text style={[styles.label, isUrgent && styles.textUrgent]}>
        {timeRemaining <= 0 ? 'Auction Ended' : 'Time Remaining'}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: Colors.primaryLight,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  containerUrgent: {
    backgroundColor: Colors.errorLight,
  },
  liveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  liveIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  liveIndicatorUrgent: {
    backgroundColor: Colors.error,
  },
  liveLabel: {
    fontSize: FontSizes.caption,
    fontWeight: '800',
    color: Colors.primary,
    letterSpacing: 1,
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  digitBox: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    minWidth: 48,
    alignItems: 'center',
  },
  digitBoxUrgent: {
    backgroundColor: Colors.error,
  },
  digit: {
    fontSize: FontSizes.h1,
    fontWeight: '800',
    color: Colors.textInverse,
  },
  separator: {
    fontSize: FontSizes.h1,
    fontWeight: '800',
    color: Colors.primary,
  },
  label: {
    fontSize: FontSizes.caption,
    color: Colors.primaryDark,
    fontWeight: '500',
  },
  textUrgent: {
    color: Colors.error,
  },
});
