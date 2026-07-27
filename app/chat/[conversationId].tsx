import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, Shadows } from '../../src/constants/theme';
import { MessageBubble } from '../../src/components/chat/MessageBubble';
import { LoadingScreen } from '../../src/components/ui/LoadingScreen';
import { chatApi } from '../../src/api/chat';
import { useToastStore } from '../../src/store/toastStore';
import { useAuthStore } from '../../src/store/authStore';
import { formatRelativeTime } from '../../src/utils/format';
import { extractErrorMessage, normalizeRole } from '../../src/utils/helpers';
import type { ChatMessage, ChatConversation } from '../../src/types';

export default function ChatMessagesScreen() {
  const { conversationId } = useLocalSearchParams<{ conversationId: string }>();
  const router = useRouter();
  const showToast = useToastStore((s) => s.showToast);
  const user = useAuthStore((s) => s.user);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversation, setConversation] = useState<ChatConversation | null>(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const fetchConversation = async () => {
    try {
      const res = await chatApi.getConversation(conversationId!);
      setConversation(res.data);
    } catch { }
  };

  const fetch = async () => {
    try {
      const res = await chatApi.getMessages(conversationId!);
      setMessages(Array.isArray(res.data) ? res.data : []);
      chatApi.markRead(conversationId!).catch(() => { });
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => {
    fetchConversation();
    fetch();
    const interval = setInterval(fetch, 5000);
    return () => clearInterval(interval);
  }, [conversationId]);

  const send = async () => {
    if (!input.trim()) return;
    setSending(true);
    try {
      const res = await chatApi.sendMessage(conversationId!, { message: input.trim() });
      setMessages((prev) => [...prev, res.data]);
      setInput('');
      setTimeout(() => flatListRef.current?.scrollToEnd(), 100);
    } catch (err: any) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSending(false);
    }
  };

  if (loading) return <LoadingScreen />;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={Colors.text} />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {conversation ? (conversation.product_title || 'Chat') : 'Chat'}
            </Text>
            {conversation && (
              <Text style={styles.headerSubtitle} numberOfLines={1}>
                👤 {(() => {
                  const isSeller = normalizeRole(user?.role) === 'seller' || normalizeRole(user?.role) === 'dealer';
                  const partnerName = conversation.other_user_name || conversation.buyer_name || conversation.seller_name;
                  return partnerName 
                    ? `${isSeller ? 'Buyer' : 'Seller'}: ${partnerName}`
                    : (isSeller ? 'Buyer' : 'Seller');
                })()}
              </Text>
            )}
          </View>
          <View style={{ width: 44 }} />
        </View>

        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item, index) => {
            const id =
              item.id ??
              item.message_id ??
              item.conversation_id ??
              null;
            return id != null ? String(id) : `fallback-${index}`;
          }}
          contentContainerStyle={styles.list}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
          renderItem={({ item }) => (
            <MessageBubble
              message={item.message}
              senderId={item.sender_id}
              senderName={item.sender_name}
              time={formatRelativeTime(item.created_at)}
              isRead={item.is_read || item.read || item.seen || item.status === 'read'}
              status={item.status}
            />
          )}
        />

        <View style={[styles.inputBar, Shadows.sm]}>
          <TextInput style={styles.input} value={input} onChangeText={setInput} placeholder="Type a message..." placeholderTextColor={Colors.textTertiary} multiline maxLength={1000} />
          <TouchableOpacity style={[styles.sendBtn, !input.trim() && styles.sendBtnDisabled]} onPress={send} disabled={sending || !input.trim()}>
            <Ionicons name="send" size={20} color={Colors.textInverse} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  keyboardAvoid: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight
  },
  backBtn: {
    padding: Spacing.xs,
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: FontSizes.body,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: FontSizes.caption,
    color: Colors.textSecondary,
    marginTop: 2,
    textAlign: 'center',
  },
  list: { padding: Spacing.sm, paddingBottom: Spacing.lg },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', padding: Spacing.sm, backgroundColor: Colors.surface, borderTopWidth: 1, borderTopColor: Colors.borderLight, gap: Spacing.sm },
  input: { flex: 1, backgroundColor: Colors.borderLight, borderRadius: 20, paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm, fontSize: FontSizes.body, color: Colors.text, maxHeight: 100 },
  sendBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center' },
  sendBtnDisabled: { opacity: 0.4 },
});
