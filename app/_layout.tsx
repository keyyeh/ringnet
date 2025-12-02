import { Stack, useRouter, usePathname } from 'expo-router';
import { useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function RootLayout() {
  const router = useRouter();
  const pathname = usePathname();        // ← thay useSegments() bằng cái này
  const initialized = useRef(false);

  useEffect(() => {
    const checkAuth = async () => {
      // Chỉ chạy 1 lần duy nhất
      if (initialized.current) return;

      const token = await AsyncStorage.getItem('access_token');

      // Đôi khi Android reload → pathname = "/" trong 1-2 frame đầu
      // → delay tí xíu để Expo Router kịp mount đúng layout
      setTimeout(() => {
        initialized.current = true;

        const currentPath = pathname || '/';

        if (token) {
          // Đã login → phải vào (tabs)
          if (currentPath.startsWith('/(auth)') || currentPath === '/' || currentPath === '/(auth)/login') {
            router.replace('/(tabs)');
          }
        } else {
          // Chưa login → phải ra login
          if (currentPath.startsWith('/(tabs)') || currentPath === '/') {
            router.replace('/(auth)/login');
          }
        }
      }, 100); // 100ms là đủ, không thấy flash
    };

    checkAuth();
  }, [pathname]); // chỉ depend vào pathname
  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <Stack>
        <Stack.Screen
          name="(auth)/login"
          options={{
            headerShown: false,
          }} />
        <Stack.Screen
          name="(tabs)"
          options={{
            headerShown: false,
          }} />
      </Stack>
    </SafeAreaView>
  );
}