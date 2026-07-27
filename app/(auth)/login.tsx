import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, KeyboardAvoidingView,
  Platform, TouchableOpacity, Image,
} from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, BorderRadius, Shadows } from '../../src/constants/theme';
import { Input } from '../../src/components/ui/Input';
import { useAuthStore } from '../../src/store/authStore';
import { useToastStore } from '../../src/store/toastStore';
import { loginSchema, LoginFormData } from '../../src/utils/validation';
import { extractErrorMessage } from '../../src/utils/helpers';

export default function LoginScreen() {
  const router = useRouter();
  const { login, isLoading } = useAuthStore();
  const showToast = useToastStore((s) => s.showToast);
  const [showPassword, setShowPassword] = useState(false);

  const videoSource = require('../../assets/login_bg.mp4');
  const player = useVideoPlayer(videoSource, player => {
    player.loop = true;
    player.muted = true;
    player.play();
  });

  const [isVideoReady, setIsVideoReady] = React.useState(false);

  React.useEffect(() => {
    const playSub = player.addListener('playingChange', (payload) => {
      if (payload.isPlaying) setIsVideoReady(true);
    });
    return () => playSub.remove();
  }, [player]);

  const { control, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      const user = await login(data);
      showToast(`Welcome back, ${user.name || 'User'}!`, 'success');
      router.replace('/');
    } catch (error: any) {
      showToast(extractErrorMessage(error), 'error');
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {/* Background Video Layer with hidden controls & centered object-fit */}
      <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
        {!isVideoReady && (
          <Image 
            source={require('../../assets/splash.png')} 
            style={[StyleSheet.absoluteFillObject, { zIndex: 1 }]} 
            resizeMode="cover" 
          />
        )}
        <VideoView
          player={player}
          style={styles.backgroundVideo}
          nativeControls={false}
          contentFit="cover"
        />
        <View style={styles.videoOverlay} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
          <View style={styles.topBar}>
            <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {/* Semi-Transparent Glassmorphic Card Container */}
          <View style={styles.authCardWrapper}>
            <View style={[styles.authCard, Shadows.lg]}>
              {/* Header Logo */}
              <View style={styles.logoHeader}>
                <Image
                  source={require('../../assets/icon.png')}
                  style={styles.logoImage}
                  resizeMode="contain"
                />
                <Text style={styles.logoTitle}>
                  Deals<Text style={{ color: Colors.primary }}>KB</Text>
                </Text>
              </View>
              <Text style={styles.authSubGlow}>
                Log in to manage listings and bid on live auctions
              </Text>

              {/* Form */}
              <View style={styles.formContainer}>
                <Controller
                  control={control}
                  name="email"
                  render={({ field: { onChange, value } }) => (
                    <Input
                      label="Email or Mobile Number"
                      placeholder="Enter email or mobile number"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      leftIcon="mail-outline"
                      value={value}
                      onChangeText={onChange}
                      error={errors.email?.message}
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="password"
                  render={({ field: { onChange, value } }) => (
                    <Input
                      label="Password"
                      placeholder="Enter password"
                      secureTextEntry={!showPassword}
                      leftIcon="lock-closed-outline"
                      rightIcon={showPassword ? 'eye-off-outline' : 'eye-outline'}
                      onRightIconPress={() => setShowPassword(!showPassword)}
                      value={value}
                      onChangeText={onChange}
                      error={errors.password?.message}
                    />
                  )}
                />

                <TouchableOpacity
                  style={styles.forgotBtn}
                  onPress={() => router.push('/(auth)/forgot-password')}
                >
                  <Text style={styles.forgotText}>Forgot Password?</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.submitBtn, isLoading && styles.submitBtnDisabled]}
                  onPress={handleSubmit(onSubmit)}
                  disabled={isLoading}
                >
                  <Text style={styles.submitBtnText}>
                    {isLoading ? 'Signing In...' : 'Log In  →'}
                  </Text>
                </TouchableOpacity>

                {/* Footer Switch */}
                <View style={styles.footerRow}>
                  <Text style={styles.footerText}>Don't have an account?</Text>
                  <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
                    <Text style={styles.footerLink}>Register</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#050912' },
  backgroundVideo: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#050912',
  },
  videoOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.22)',
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    justifyContent: 'center',
  },
  topBar: {
    marginBottom: Spacing.md,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  authCardWrapper: {
    alignItems: 'center',
    width: '100%',
  },
  authCard: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.90)',
    borderRadius: 24,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.95)',
    padding: Spacing.xl,
  },
  logoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs + 2,
    marginBottom: Spacing.xs,
  },
  logoImage: {
    width: 42,
    height: 42,
  },
  logoTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: -0.5,
  },
  authSubGlow: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '600',
    color: '#475569',
    textAlign: 'center',
    marginBottom: Spacing.xl,
    lineHeight: 18,
  },
  formContainer: {
    gap: Spacing.sm,
  },
  forgotBtn: {
    alignSelf: 'flex-end',
    marginBottom: Spacing.sm,
  },
  forgotText: {
    fontSize: FontSizes.caption,
    fontWeight: '700',
    color: Colors.primary,
  },
  submitBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  submitBtnDisabled: {
    opacity: 0.7,
  },
  submitBtnText: {
    fontSize: FontSizes.body,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.md,
  },
  footerText: {
    fontSize: FontSizes.bodySmall,
    color: '#475569',
  },
  footerLink: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '800',
    color: Colors.primary,
  },
});
