import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, BorderRadius, Shadows } from '../../src/constants/theme';
import { Button } from '../../src/components/ui/Button';
import { LoadingScreen } from '../../src/components/ui/LoadingScreen';
import { communityApi } from '../../src/api/community';
import { useAuthStore } from '../../src/store/authStore';
import { useToastStore } from '../../src/store/toastStore';
import { formatINR, formatDate } from '../../src/utils/format';
import { extractErrorMessage, getCategoryColor } from '../../src/utils/helpers';
import type { CommunityRequest } from '../../src/types';

export default function CommunityDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const showToast = useToastStore((s) => s.showToast);
  const [request, setRequest] = useState<CommunityRequest | null>(null);
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    try { const res = await communityApi.getOne(id!); setRequest(res.data); } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [id]);

  const join = async () => {
    try { await communityApi.join(id!); showToast('Joined!', 'success'); fetch(); } catch (err: any) { showToast(extractErrorMessage(err), 'error'); }
  };

  const leave = async () => {
    try { await communityApi.leave(id!); showToast('Left request', 'info'); fetch(); } catch (err: any) { showToast(extractErrorMessage(err), 'error'); }
  };

  if (loading) return <LoadingScreen />;
  if (!request) return <View style={styles.safe}><Text>Not found</Text></View>;

  const color = getCategoryColor(request.product_type);
  const isOwner = user?.id === request.user_id;
  const isParticipant = request.participants?.includes(user?.id || '');

  return (
    <SafeAreaView style={styles.safe}>
      <TouchableOpacity onPress={() => router.back()} style={styles.back}><Ionicons name="arrow-back" size={24} color={Colors.text} /></TouchableOpacity>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={[styles.typeBadge, { backgroundColor: color + '20' }]}>
          <Text style={[styles.typeText, { color }]}>{request.product_type}</Text>
        </View>
        <Text style={styles.title}>{request.brand} {request.model}</Text>
        <Text style={styles.budget}>{formatINR(request.budget_min)} – {formatINR(request.budget_max)}</Text>
        <Text style={styles.condition}>Condition: {request.condition_preference}</Text>
        <Text style={styles.desc}>{request.description}</Text>
        <View style={styles.meta}>
          <Text style={styles.metaText}>By: {request.user_name || 'User'}</Text>
          <Text style={styles.metaText}>Posted: {formatDate(request.created_at)}</Text>
          <Text style={styles.metaText}>Participants: {request.participant_count || 0}</Text>
        </View>

        {!isOwner && !isParticipant && <Button title="Join Request" onPress={join} size="lg" />}
        {isParticipant && <Button title="Leave Request" onPress={leave} variant="outline" size="lg" />}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  back: { padding: Spacing.base },
  container: { padding: Spacing.xl, gap: Spacing.md },
  typeBadge: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: BorderRadius.full, alignSelf: 'flex-start' },
  typeText: { fontSize: FontSizes.bodySmall, fontWeight: '700', textTransform: 'capitalize' },
  title: { fontSize: FontSizes.h2, fontWeight: '800', color: Colors.text },
  budget: { fontSize: FontSizes.h3, fontWeight: '700', color: Colors.primary },
  condition: { fontSize: FontSizes.body, color: Colors.textSecondary },
  desc: { fontSize: FontSizes.body, color: Colors.text, lineHeight: 24 },
  meta: { gap: Spacing.xs, paddingTop: Spacing.md, borderTopWidth: 1, borderTopColor: Colors.borderLight },
  metaText: { fontSize: FontSizes.bodySmall, color: Colors.textSecondary },
});
