import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, BorderRadius } from '../../src/constants/theme';
import { Button } from '../../src/components/ui/Button';
import { Input } from '../../src/components/ui/Input';
import { communityApi } from '../../src/api/community';
import { useToastStore } from '../../src/store/toastStore';
import { communityRequestSchema, CommunityRequestFormData } from '../../src/utils/validation';
import { extractErrorMessage } from '../../src/utils/helpers';
import { PRODUCT_TYPES, CATEGORY_LABELS } from '../../src/constants/config';

export default function CreateCommunityRequestScreen() {
  const router = useRouter();
  const showToast = useToastStore((s) => s.showToast);
  const [loading, setLoading] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<CommunityRequestFormData>({
    resolver: zodResolver(communityRequestSchema),
    defaultValues: { product_type: 'car', brand: '', model: '', budget_min: 0, budget_max: 0, condition_preference: '', description: '' },
  });

  const onSubmit = async (data: CommunityRequestFormData) => {
    setLoading(true);
    try {
      await communityApi.create(data);
      showToast('Request created!', 'success');
      router.back();
    } catch (err: any) { showToast(extractErrorMessage(err), 'error'); } finally { setLoading(false); }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-back" size={24} color={Colors.text} /></TouchableOpacity>
        <Text style={styles.headerTitle}>Create Request</Text>
        <View style={{ width: 24 }} />
      </View>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Controller control={control} name="product_type" render={({ field: { onChange, value } }) => (
          <View style={styles.typeRow}>
            {PRODUCT_TYPES.map((t, index) => (
              <TouchableOpacity key={`${t}-${index}`} style={[styles.typeBtn, value === t && styles.typeBtnActive]} onPress={() => onChange(t)}>
                <Text style={[styles.typeText, value === t && styles.typeTextActive]}>{CATEGORY_LABELS[t]}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )} />
        <Controller control={control} name="brand" render={({ field: { onChange, value } }) => (<Input label="Brand" placeholder="e.g. Honda" value={value} onChangeText={onChange} error={errors.brand?.message} />)} />
        <Controller control={control} name="model" render={({ field: { onChange, value } }) => (<Input label="Model" placeholder="e.g. City" value={value} onChangeText={onChange} error={errors.model?.message} />)} />
        <Controller control={control} name="budget_min" render={({ field: { onChange, value } }) => (<Input label="Min Budget (₹)" keyboardType="number-pad" value={value ? String(value) : ''} onChangeText={(t) => onChange(parseInt(t) || 0)} error={errors.budget_min?.message} />)} />
        <Controller control={control} name="budget_max" render={({ field: { onChange, value } }) => (<Input label="Max Budget (₹)" keyboardType="number-pad" value={value ? String(value) : ''} onChangeText={(t) => onChange(parseInt(t) || 0)} error={errors.budget_max?.message} />)} />
        <Controller control={control} name="condition_preference" render={({ field: { onChange, value } }) => (<Input label="Condition Preference" placeholder="e.g. Good, Excellent" value={value} onChangeText={onChange} error={errors.condition_preference?.message} />)} />
        <Controller control={control} name="description" render={({ field: { onChange, value } }) => (<Input label="Description" placeholder="Describe what you're looking for..." multiline numberOfLines={4} value={value} onChangeText={onChange} error={errors.description?.message} />)} />
        <Button title="Create Request" onPress={handleSubmit(onSubmit)} loading={loading} size="lg" />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.base },
  headerTitle: { fontSize: FontSizes.h4, fontWeight: '700', color: Colors.text },
  container: { padding: Spacing.xl, paddingBottom: 40 },
  typeRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.lg, flexWrap: 'wrap' },
  typeBtn: { paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, backgroundColor: Colors.borderLight },
  typeBtnActive: { backgroundColor: Colors.primary },
  typeText: { fontSize: FontSizes.bodySmall, fontWeight: '600', color: Colors.textSecondary },
  typeTextActive: { color: Colors.textInverse },
});
