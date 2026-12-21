import '@/global.css';

import { Stack, ThemeProvider } from 'expo-router';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';

import { fonts } from '@/theme/fonts';
import { darkTheme, lightTheme } from '@/theme/navigation';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [fontsLoaded, fontError] = useFonts(fonts);

  if (!fontsLoaded && !fontError) return null;

  return (
    <ThemeProvider value={colorScheme === 'dark' ? darkTheme : lightTheme}>
      <Stack
        screenOptions={{
          headerTitleStyle: { fontFamily: 'PlusJakartaSans_800ExtraBold' },
        }}>
        <Stack.Screen name="index" options={{ title: 'Habbi' }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
