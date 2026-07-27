import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, BorderRadius } from '../../constants/theme';
import { Avatar } from '../ui/Avatar';
import { formatRelativeTime, truncate } from '../../utils/format';

interface ChatListItemProps {
  name: string;
  lastMessage?: string;
  lastMessageAt?: string;
  unreadCount?: number;
  productTitle?: string;
  isOwnLastMessage?: boolean;
  isLastMessageRead?: boolean;
  onPress: () => void;
}

export const ChatListItem: React.FC<ChatListItemProps> = ({
  name,
  lastMessage,
  lastMessageAt,
  unreadCount = 0,
  productTitle,
  isOwnLastMessage,
  isLastMessageRead,
  onPress,
}) => {
  const hasUnread = unreadCount > 0;

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
      <Avatar name={name} size={48} />
      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={[styles.name, hasUnread && styles.nameUnread]} numberOfLines={1}>{name}</Text>
          {lastMessageAt && (
            <Text style={[styles.time, hasUnread && styles.timeUnread]}>
              {formatRelativeTime(lastMessageAt)}
            </Text>
          )}
        </View>
        {productTitle && <Text style={styles.product} numberOfLines={1}>📦 {productTitle}</Text>}
        <View style={styles.bottomRow}>
          <View style={styles.messagePreviewRow}>
            {isOwnLastMessage && (
              <Ionicons
                name={isLastMessageRead ? 'checkmark-done' : 'checkmark'}
                size={16}
                color={isLastMessageRead ? '#38BDF8' : Colors.textTertiary}
                style={{ marginRight: 4 }}
              />
            )}
            <Text style={[styles.message, hasUnread && styles.messageUnread]} numberOfLines={1}>
              {lastMessage ? truncate(lastMessage, 45) : 'No messages yet'}
            </Text>
          </View>
          {hasUnread && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadText}>{unreadCount > 99 ? '99+' : unreadCount}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
    gap: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  content: {
    flex: 1,
    gap: 2,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    fontSize: FontSizes.body,
    fontWeight: '500',
    color: Colors.text,
    flex: 1,
  },
  nameUnread: {
    fontWeight: '700',
  },
  time: {
    fontSize: FontSizes.caption,
    color: Colors.textTertiary,
    marginLeft: Spacing.sm,
  },
  timeUnread: {
    color: Colors.primary,
    fontWeight: '600',
  },
  product: {
    fontSize: FontSizes.caption,
    color: Colors.textSecondary,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  messagePreviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  message: {
    fontSize: FontSizes.bodySmall,
    color: Colors.textSecondary,
    flex: 1,
  },
  messageUnread: {
    color: Colors.text,
    fontWeight: '500',
  },
  unreadBadge: {
    backgroundColor: Colors.primary,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 5,
    marginLeft: Spacing.sm,
  },
  unreadText: {
    color: Colors.textInverse,
    fontSize: FontSizes.tiny,
    fontWeight: '700',
  },
});
