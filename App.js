import React, { useEffect, useRef, useState } from 'react';
import { Alert, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts, Vazirmatn_400Regular, Vazirmatn_700Bold, Vazirmatn_900Black } from '@expo-google-fonts/vazirmatn';
import Main from './src/pages/Main';
import { ThemeProvider } from './src/theme/ThemeContext';
import { resolveTheme } from './src/theme';

export default function App() {
  const [ready] = useFonts({ Vazirmatn_400Regular, Vazirmatn_700Bold, Vazirmatn_900Black });
  const systemTheme = useColorScheme();
  const [themeMode, setThemeMode] = useState('system');
  const [themeReady, setThemeReady] = useState(false);
  const pendingThemeWrite = useRef(Promise.resolve());
  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem('roozane.theme').then(value => { if (mounted && ['system', 'light', 'dark'].includes(value)) setThemeMode(value); })
      .catch(() => { if (mounted) Alert.alert('خواندن تنظیمات ظاهر ناموفق بود'); })
      .finally(() => { if (mounted) setThemeReady(true); });
    return () => { mounted = false; };
  }, []);
  const onThemeChange = mode => {
    setThemeMode(mode);
    pendingThemeWrite.current = pendingThemeWrite.current.then(() => AsyncStorage.setItem('roozane.theme', mode)).catch(() => Alert.alert('ذخیره تنظیمات ظاهر ناموفق بود'));
  };
  return ready && themeReady ? <SafeAreaProvider><ThemeProvider dark={resolveTheme(themeMode, systemTheme) === 'dark'}><Main themeMode={themeMode} onThemeChange={onThemeChange} /></ThemeProvider></SafeAreaProvider> : null;
}
