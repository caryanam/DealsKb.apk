import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAuthStore } from '../src/store/authStore';
import { Toast } from '../src/components/ui/Toast';
import { LoadingScreen } from '../src/components/ui/LoadingScreen';
import { Colors } from '../src/constants/theme';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 30000,
      refetchOnWindowFocus: false,
    },
  },
});

export default function RootLayout() {
  const { isHydrated, hydrate } = useAuthStore();

  useEffect(() => {
    hydrate();
  }, []);

  if (!isHydrated) {
    return <LoadingScreen message="Loading DealsKB..." />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style="dark" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: Colors.background },
              animation: 'slide_from_right',
            }}
          >
            <Stack.Screen name="index" />
            <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
            <Stack.Screen name="(buyer)" options={{ animation: 'fade' }} />
            <Stack.Screen name="(seller)" options={{ animation: 'fade' }} />
            <Stack.Screen name="(dealer)" options={{ animation: 'fade' }} />
            <Stack.Screen name="(admin)" options={{ animation: 'fade' }} />
            <Stack.Screen name="product/[id]" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="product/auction/[id]" options={{ animation: 'slide_from_bottom' }} />
            <Stack.Screen name="product-form" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="payment/plans" />
            <Stack.Screen name="payment/checkout" options={{ animation: 'slide_from_bottom' }} />
            <Stack.Screen name="chat/index" />
            <Stack.Screen name="chat/requests" />
            <Stack.Screen name="chat/[conversationId]" />
            <Stack.Screen name="community/[id]" />
            <Stack.Screen name="community/create" />
            <Stack.Screen name="admin/user/[id]" />
            <Stack.Screen name="admin/report/[id]" />
            <Stack.Screen name="admin/analytics" />
            <Stack.Screen name="my-bids" />
            <Stack.Screen name="my-wins" />
            <Stack.Screen name="report" />
          </Stack>
          <Toast />
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
