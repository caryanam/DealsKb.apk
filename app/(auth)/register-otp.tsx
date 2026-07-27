import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, BorderRadius } from '../../src/constants/theme';
import { Button } from '../../src/components/ui/Button';
import { useAuthStore } from '../../src/store/authStore';
import { useToastStore } from '../../src/store/toastStore';
import { authApi } from '../../src/api/auth';
import { extractErrorMessage } from '../../src/utils/helpers';

export default function RegisterOtpScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    email: string; name: string; role: string;
    mobile_number: string; password: string;
  }>();
  const { setAuth } = useAuthStore();
  const showToast = useToastStore((s) => s.showToast);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const verify = async () => {
    if (otp.length !== 6) {
      showToast('Please enter 6-digit OTP', 'warning');
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.verifyRegistrationOtp({
        email: params.email!,
        name: params.name!,
        role: params.role!,
        mobile_number: params.mobile_number!,
        password: params.password!,
        otp,
      });
      const { access_token, user } = res.data;
      await setAuth(access_token, user);
      showToast('Account created successfully!', 'success');
      router.replace('/');
    } catch (error: any) {
      showToast(extractErrorMessage(error), 'error');
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async () => {
    setResending(true);
    try {
      await authApi.sendRegistrationOtp({
        email: params.email!,
        name: params.name!,
        role: params.role!,
        mobile_number: params.mobile_number,
        password: params.password,
      });
      showToast('OTP resent!', 'success');
    } catch (error: any) {
      showToast(extractErrorMessage(error), 'error');
    } finally {
      setResending(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.iconContainer}>
          <Ionicons name="mail-open" size={56} color={Colors.primary} />
        </View>
        <Text style={styles.heading}>Verify Email</Text>
        <Text style={styles.sub}>We sent a 6-digit code to</Text>
        <Text style={styles.email}>{params.email}</Text>

        <View style={styles.otpContainer}>
          <TextInput
            style={styles.otpInput}
            value={otp}
            onChangeText={(t) => setOtp(t.replace(/[^0-9]/g, '').slice(0, 6))}
            keyboardType="number-pad"
            maxLength={6}
            placeholder="000000"
            placeholderTextColor={Colors.textTertiary}
            textAlign="center"
          />
        </View>

        <Button title="Verify & Create Account" onPress={verify} loading={loading} size="lg" />

        <Button
          title={resending ? 'Sending...' : 'Resend OTP'}
          onPress={resendOtp}
          variant="ghost"
          loading={resending}
          size="sm"
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flexGrow: 1, padding: Spacing.xl, alignItems: 'center', justifyContent: 'center' },
  iconContainer: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: Colors.primaryLight, justifyContent: 'center', alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  heading: { fontSize: FontSizes.h2, fontWeight: '700', color: Colors.text, marginBottom: Spacing.sm },
  sub: { fontSize: FontSizes.body, color: Colors.textSecondary },
  email: { fontSize: FontSizes.body, fontWeight: '700', color: Colors.primary, marginBottom: Spacing.xxl },
  otpContainer: { width: '100%', marginBottom: Spacing.xl },
  otpInput: {
    fontSize: 32, fontWeight: '800', color: Colors.text, letterSpacing: 16,
    borderWidth: 2, borderColor: Colors.border, borderRadius: BorderRadius.md,
    paddingVertical: Spacing.lg, paddingHorizontal: Spacing.xl,
    backgroundColor: Colors.surface,
  },
});
