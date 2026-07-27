import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, BorderRadius } from '../../constants/theme';
import { useAuthStore } from '../../store/authStore';

interface MessageBubbleProps {
  message: string;
  senderId: string;
  senderName?: string;
  time?: string;
  isRead?: boolean;
  status?: string;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  senderId,
  senderName,
  time,
  isRead,
  status,
}) => {
  const user = useAuthStore((s) => s.user);
  const isOwn = user?.id === senderId || user?.user_id === senderId;

  const normStatus = status?.toString().toLowerCase();
  const readState = Boolean(isRead || normStatus === 'read' || normStatus === 'seen');
  const deliveredState = Boolean(readState || normStatus === 'delivered');

  return (
    <View style={[styles.container, isOwn ? styles.ownContainer : styles.otherContainer]}>
      {!isOwn && senderName && <Text style={styles.senderName}>{senderName}</Text>}
      <View style={[styles.bubble, isOwn ? styles.ownBubble : styles.otherBubble]}>
        <Text style={[styles.message, isOwn ? styles.ownMessage : styles.otherMessage]}>
          {message}
        </Text>
        <View style={styles.footerRow}>
          {time && (
            <Text style={[styles.time, isOwn ? styles.ownTime : styles.otherTime]}>
              {time}
            </Text>
          )}
          {isOwn && (
            <Ionicons
              name={deliveredState ? 'checkmark-done' : 'checkmark'}
              size={15}
              color={readState ? '#38BDF8' : 'rgba(255, 255, 255, 0.75)'}
              style={styles.tickIcon}
            />
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 3,
    paddingHorizontal: Spacing.xs,
    maxWidth: '82%',
  },
  ownContainer: {
    alignSelf: 'flex-end',
  },
  otherContainer: {
    alignSelf: 'flex-start',
  },
  senderName: {
    fontSize: FontSizes.caption,
    color: Colors.primary,
    fontWeight: '600',
    marginBottom: 2,
    paddingLeft: Spacing.sm,
  },
  bubble: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: 6,
    borderRadius: BorderRadius.lg,
  },
  ownBubble: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 4,
  },
  otherBubble: {
    backgroundColor: Colors.borderLight,
    borderBottomLeftRadius: 4,
  },
  message: {
    fontSize: FontSizes.body,
    lineHeight: 22,
  },
  ownMessage: {
    color: Colors.textInverse,
  },
  otherMessage: {
    color: Colors.text,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 2,
    gap: 4,
  },
  time: {
    fontSize: FontSizes.tiny,
  },
  ownTime: {
    color: 'rgba(255, 255, 255, 0.8)',
  },
  otherTime: {
    color: Colors.textTertiary,
  },
  tickIcon: {
    marginLeft: 2,
  },
});

