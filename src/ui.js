import React, { createContext, useContext } from 'react';
import { I18nManager, Modal, Pressable, ScrollView, Text, TextInput, View, KeyboardAvoidingView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as L from 'lucide-react-native';
import { toJalaali } from 'jalaali-js';
import { darkColors, lightColors } from './theme';

const Theme = createContext(lightColors);
export const ThemeProvider = ({ dark, children }) => <Theme.Provider value={dark ? darkColors : lightColors}>{children}</Theme.Provider>;
export const useTheme = () => useContext(Theme);
export const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
const months = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
export const jDate = d => { const j = toJalaali(d); return { day: fa(j.jd), month: months[j.jm - 1], year: fa(j.jy) }; };
export const iconFor = name => L[name] || L.Sparkles;
export const right = I18nManager.isRTL ? 'left' : 'right';
const fonts = { 400: 'Vazirmatn_400Regular', 700: 'Vazirmatn_700Bold', 900: 'Vazirmatn_900Black' };
const Accent = createContext(lightColors.brand);
export const accentText = color => {
  const rgb = [1, 3, 5].map(index => parseInt(color.slice(index, index + 2), 16) / 255).map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  const luminance = rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
  return luminance > 0.179 ? '#000' : '#fff';
};

export const T = ({ w = 400, size = 14, color, style, ...p }) => {
  const C = useTheme();
  return <Text {...p} style={[{ fontFamily: fonts[w], fontSize: size, color: color || C.ink, textAlign: right }, style]} />;
};

export const Row = ({ style, ...p }) => <View {...p} style={[{ flexDirection: 'row', alignItems: 'center', gap: 12 }, style]} />;
export const cardStyle = C => ({ backgroundColor: C.card, borderRadius: 18, padding: 14, borderWidth: 1, borderColor: C.line });

export const Badge = ({ icon, color }) => { const I = iconFor(icon); return (
  <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: color + '22', alignItems: 'center', justifyContent: 'center' }}><I size={22} color={color} /></View>); };

export const Chip = ({ label, on, onPress, style }) => { const C = useTheme(), accent = useContext(Accent); return (
  <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: on }}
    style={[{ minHeight: 44, minWidth: 44, paddingHorizontal: 12, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: on ? accent : C.line, backgroundColor: on ? accent : C.card }, style]}>
    <T w={on ? 700 : 400} color={on ? accentText(accent) : C.ink} style={{ textAlign: 'center' }}>{label}</T>
  </Pressable>); };

export const Field = p => { const C = useTheme(), accent = useContext(Accent); return <TextInput placeholderTextColor={C.muted} selectionColor={accent} keyboardAppearance={C === darkColors ? 'dark' : 'light'} {...p}
  style={[cardStyle(C), { fontFamily: fonts[400], fontSize: 15, color: C.ink, textAlign: right, borderColor: accent + '55' }, p.style]} />; };

export const Button = ({ label, onPress, danger }) => { const C = useTheme(), accent = useContext(Accent), color = danger ? C.danger : accent; return (
  <Pressable onPress={onPress} android_ripple={{ color: '#ffffff44' }} style={{ backgroundColor: color, borderRadius: 16, padding: 14 }}>
    <T w={700} color={accentText(color)} style={{ textAlign: 'center' }}>{label}</T>
  </Pressable>); };

export const Sheet = ({ title, onClose, children, footer, accent }) => { const C = useTheme(); return (
  <Accent.Provider value={accent || C.brand}>
  <Modal animationType="slide" onRequestClose={onClose}>
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <Row style={{ padding: 16, justifyContent: 'space-between' }}>
        <T w={900} size={20}>{title}</T>
        <Pressable onPress={onClose} hitSlop={12} accessibilityLabel="بستن"><L.X color={C.ink} /></Pressable>
      </Row>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, padding: 16, gap: 14 }}>
          {children}
          {footer && <View style={{ marginTop: 'auto', paddingTop: 16, gap: 10 }}>{footer}</View>}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  </Modal>
  </Accent.Provider>); };
