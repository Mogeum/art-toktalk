import { useEffect, useState } from 'react';
import { Stack, router, useRootNavigationState } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function RootLayout() {
  const navigationState = useRootNavigationState();
  const [target, setTarget] = useState<'/' | '/login' | null>(null);

  useEffect(() => {
    AsyncStorage.getItem('hasLaunched').then((value) => {
      if (!value) {
        AsyncStorage.setItem('hasLaunched', 'true');
        setTarget('/login');
      } else {
        setTarget('/');
      }
    });
  }, []);

  useEffect(() => {
    if (!navigationState?.key || !target) return;
    router.replace(target);
  }, [navigationState?.key, target]);
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="art/[id]" options={{ headerShown: false, gestureEnabled: true }} />
    </Stack>
  );
}
