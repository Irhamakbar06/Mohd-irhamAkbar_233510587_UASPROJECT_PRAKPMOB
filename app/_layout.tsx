import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { ActivityIndicator, View, StyleSheet } from 'react-native';

function NavigationGuard() {
  const { isLoggedIn, user } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    // Determine if user is in the tabs or product folder (protected area)
    const inAuthGroup = segments[0] === '(tabs)' || segments[0] === 'product';

    if (!isLoggedIn && inAuthGroup) {
      // Redirect to login if accessing a protected route without being logged in
      router.replace('/login');
    } else if (isLoggedIn && segments[0] === 'login') {
      // Redirect to home if logged in and trying to access login screen
      router.replace('/(tabs)');
    } else if (isLoggedIn && (segments as any).length === 0) {
      // Redirect to home if at root and logged in
      router.replace('/(tabs)');
    }
  }, [isLoggedIn, segments]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="login" options={{ gestureEnabled: false }} />
      <Stack.Screen name="(tabs)" options={{ gestureEnabled: false }} />
      <Stack.Screen
        name="product/[id]"
        options={{
          headerShown: true,
          headerTitle: 'Detail Produk',
          headerBackTitle: 'Kembali',
          headerTintColor: '#10b981',
          headerTitleStyle: { fontWeight: 'bold', color: '#1f2937' },
        }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <NavigationGuard />
    </AuthProvider>
  );
}
