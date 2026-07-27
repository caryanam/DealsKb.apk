import React, { useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes } from '../../src/constants/theme';
import { paymentsApi } from '../../src/api/payments';
import { useToastStore } from '../../src/store/toastStore';
import { extractErrorMessage } from '../../src/utils/helpers';

export default function CheckoutScreen() {
  const router = useRouter();
  const { orderId, gatewayUrl, encRequest, accessCode, merchantId, planName } = useLocalSearchParams<{
    orderId: string;
    gatewayUrl: string;
    encRequest: string;
    accessCode: string;
    merchantId?: string;
    planName?: string;
    amount?: string;
  }>();
  const showToast = useToastStore((s) => s.showToast);
  const [verifying, setVerifying] = useState(false);

  const escapeJs = (v: unknown) =>
    String(v ?? '')
      .replace(/\\/g, '\\\\')
      .replace(/'/g, "\\'")
      .replace(/\r?\n/g, ' ');

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <style>
    body { font-family: -apple-system, Roboto, sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; margin: 0; background-color: #FAF6EA; color: #1F1A1D; }
    .spinner { border: 4px solid #EFEAE0; border-top: 4px solid #6B1B71; border-radius: 50%; width: 44px; height: 44px; animation: spin 1s linear infinite; }
    @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
  </style>
</head>
<body>
  <div class="spinner"></div>
  <p style="margin-top: 16px; font-weight: 600; font-size: 15px;">Redirecting to CCAvenue Secure Gateway...</p>
  <p style="font-size: 12px; color: #8B8278;">Order: ${escapeJs(orderId)}</p>
  <form id="ccavenue_form" method="POST" action="${escapeJs(gatewayUrl)}">
    <input type="hidden" name="encRequest" value="${escapeJs(encRequest)}" />
    <input type="hidden" name="access_code" value="${escapeJs(accessCode)}" />
    ${merchantId ? `<input type="hidden" name="merchant_id" value="${escapeJs(merchantId)}" />` : ''}
  </form>
  <script>
    setTimeout(function() {
      document.getElementById('ccavenue_form').submit();
    }, 300);
  </script>
</body>
</html>`;

  const handleNavStateChange = async (navState: any) => {
    const url = navState.url || '';
    if (!url || verifying) return;

    if (
      url.includes('payment-result') ||
      url.includes('/payments/ccavenue/callback') ||
      url.includes('/payments/ccavenue/cancel') ||
      url.includes('status=') ||
      url.includes('order_id=')
    ) {
      setVerifying(true);
      try {
        const res = await paymentsApi.getPaymentStatus(orderId!);
        const status = (res.data?.status || '').toUpperCase();
        if (status === 'SUCCESS') {
          showToast('Payment completed successfully!', 'success');
          router.replace('/(seller)/dashboard');
        } else {
          showToast(`Payment ${status.toLowerCase()}. Please try again.`, 'error');
          router.back();
        }
      } catch (err: any) {
        showToast(extractErrorMessage(err), 'error');
        router.back();
      } finally {
        setVerifying(false);
      }
    }
  };

  if (verifying) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.verifyOverlay}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.verifyText}>Verifying Payment Status...</Text>
          <Text style={styles.verifySubText}>Please wait, do not close this screen.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={28} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>{planName || 'Checkout'}</Text>
        <View style={{ width: 28 }} />
      </View>
      <WebView
        source={{ html, baseUrl: 'https://dealskb.com' }}
        originWhitelist={['*']}
        onNavigationStateChange={handleNavStateChange}
        javaScriptEnabled
        domStorageEnabled
        thirdPartyCookiesEnabled
        sharedCookiesEnabled
        javaScriptCanOpenWindowsAutomatically
        mixedContentMode="always"
        cacheEnabled={false}
        startInLoadingState
        renderLoading={() => <ActivityIndicator size="large" color={Colors.primary} style={{ flex: 1 }} />}
        onError={(e) => showToast(e.nativeEvent.description || 'Payment page failed to load', 'error')}
        style={styles.webview}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.base },
  title: { fontSize: FontSizes.h4, fontWeight: '700', color: Colors.text },
  webview: { flex: 1, backgroundColor: '#FFFFFF' },
  verifyOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: Spacing.md },
  verifyText: { fontSize: FontSizes.h4, fontWeight: '700', color: Colors.text },
  verifySubText: { fontSize: FontSizes.bodySmall, color: Colors.textSecondary, textAlign: 'center', paddingHorizontal: Spacing.xl },
});
