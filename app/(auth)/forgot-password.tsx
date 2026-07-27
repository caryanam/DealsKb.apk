import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes } from '../../src/constants/theme';
import { Button } from '../../src/components/ui/Button';
import { Input } from '../../src/components/ui/Input';
import { useToastStore } from '../../src/store/toastStore';
import { forgotPasswordSchema, ForgotPasswordFormData } from '../../src/utils/validation';
import { authApi } from '../../src/api/auth';
import { extractErrorMessage } from '../../src/utils/helpers';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const showToast = useToastStore((s) => s.showToast);
  const [loading, setLoading] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    setLoading(true);
    try {
      await authApi.forgotPasswordSendOtp(data.email);
      showToast('OTP sent to your email', 'success');
      router.push({ pathname: '/(auth)/reset-password', params: { email: data.email } });
    } catch (error: any) {
      showToast(extractErrorMessage(error), 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.heading}>Forgot Password</Text>
        <Text style={styles.sub}>Enter your email and we'll send you a reset code.</Text>

        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Email Address"
              placeholder="your@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              leftIcon="mail-outline"
              value={value}
              onChangeText={onChange}
              error={errors.email?.message}
            />
          )}
        />

        <Button title="Send Reset Code" onPress={handleSubmit(onSubmit)} loading={loading} size="lg" />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flexGrow: 1, padding: Spacing.xl },
  backBtn: { marginBottom: Spacing.lg },
  heading: { fontSize: FontSizes.h2, fontWeight: '700', color: Colors.text, marginBottom: Spacing.xs },
  sub: { fontSize: FontSizes.bodySmall, color: Colors.textSecondary, marginBottom: Spacing.xxl },
});
