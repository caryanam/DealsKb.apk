import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes } from '../../src/constants/theme';
import { Button } from '../../src/components/ui/Button';
import { Input } from '../../src/components/ui/Input';
import { useToastStore } from '../../src/store/toastStore';
import { resetPasswordSchema, ResetPasswordFormData } from '../../src/utils/validation';
import { authApi } from '../../src/api/auth';
import { extractErrorMessage } from '../../src/utils/helpers';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const { email } = useLocalSearchParams<{ email: string }>();
  const showToast = useToastStore((s) => s.showToast);
  const [loading, setLoading] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { otp: '', password: '', confirmPassword: '' },
  });

  const onSubmit = async (data: ResetPasswordFormData) => {
    setLoading(true);
    try {
      const verifyRes = await authApi.forgotPasswordVerifyOtp(email!, data.otp);
      const resetToken = (verifyRes.data as any)?.reset_token;
      if (!resetToken) {
        throw new Error('Verification did not return a reset token.');
      }
      await authApi.forgotPasswordReset(email!, resetToken, data.password);
      showToast('Password reset successfully!', 'success');
      router.replace('/(auth)/login');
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
        <Text style={styles.heading}>Reset Password</Text>
        <Text style={styles.sub}>Enter the OTP sent to {email} and your new password.</Text>

        <Controller control={control} name="otp"
          render={({ field: { onChange, value } }) => (
            <Input label="OTP Code" placeholder="6-digit code" keyboardType="number-pad"
              maxLength={6} leftIcon="key-outline" value={value} onChangeText={onChange}
              error={errors.otp?.message} />
          )} />
        <Controller control={control} name="password"
          render={({ field: { onChange, value } }) => (
            <Input label="New Password" placeholder="Min 6 characters" secureTextEntry
              leftIcon="lock-closed-outline" value={value} onChangeText={onChange}
              error={errors.password?.message} />
          )} />
        <Controller control={control} name="confirmPassword"
          render={({ field: { onChange, value } }) => (
            <Input label="Confirm Password" placeholder="Re-enter password" secureTextEntry
              leftIcon="lock-closed-outline" value={value} onChangeText={onChange}
              error={errors.confirmPassword?.message} />
          )} />

        <Button title="Reset Password" onPress={handleSubmit(onSubmit)} loading={loading} size="lg" />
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
