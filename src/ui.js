import React from 'react';
import { I18nManager, Modal, Pressable, ScrollView, Text, TextInput, View, KeyboardAvoidingView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as L from 'lucide-react-native';
import { toJalaali } from 'jalaali-js';

export const C = { ink: '#0d2f2a', muted: '#66807a', brand: '#04705f', leaf: '#6fdc8c', bg: '#f2f7f5', card: '#fff', line: '#dce9e4', danger: '#c4434d' };
export const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
const months = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
export const jDate = d => { const j = toJalaali(d); return { day: fa(j.jd), month: months[j.jm - 1], year: fa(j.jy) }; };
export const iconFor = name => L[name] || L.Sparkles;
export const right = I18nManager.isRTL ? 'left' : 'right';
const fonts = { 400: 'Vazirmatn_400Regular', 700: 'Vazirmatn_700Bold', 900: 'Vazirmatn_900Black' };

export const T = ({ w = 400, size = 14, color = C.ink, style, ...p }) =>
  <Text {...p} style={[{ fontFamily: fonts[w], fontSize: size, color, textAlign: right }, style]} />;

export const Row = ({ style, ...p }) => <View {...p} style={[{ flexDirection: 'row', alignItems: 'center', gap: 12 }, style]} />;
export const card = { backgroundColor: C.card, borderRadius: 18, padding: 14, borderWidth: 1, borderColor: C.line };

export const Badge = ({ icon, color }) => { const I = iconFor(icon); return (
  <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: color + '22', alignItems: 'center', justifyContent: 'center' }}><I size={22} color={color} /></View>); };

export const Chip = ({ label, on, onPress, style }) => (
  <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: on }}
    style={[{ minHeight: 44, minWidth: 44, paddingHorizontal: 12, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: on ? C.brand : C.line, backgroundColor: on ? C.brand : C.card }, style]}>
    <T w={on ? 700 : 400} color={on ? '#fff' : C.ink} style={{ textAlign: 'center' }}>{label}</T>
  </Pressable>);

export const Field = p => <TextInput placeholderTextColor={C.muted} {...p}
  style={[card, { fontFamily: fonts[400], fontSize: 15, color: C.ink, textAlign: right }, p.style]} />;

export const Button = ({ label, onPress, danger }) => (
  <Pressable onPress={onPress} android_ripple={{ color: '#ffffff44' }} style={{ backgroundColor: danger ? C.danger : C.brand, borderRadius: 16, padding: 14 }}>
    <T w={700} color="#fff" style={{ textAlign: 'center' }}>{label}</T>
  </Pressable>);

export const Sheet = ({ title, onClose, children }) => (
  <Modal animationType="slide" onRequestClose={onClose}>
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <Row style={{ padding: 16, justifyContent: 'space-between' }}>
        <T w={900} size={20}>{title}</T>
        <Pressable onPress={onClose} hitSlop={12} accessibilityLabel="بستن"><L.X color={C.ink} /></Pressable>
      </Row>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, gap: 14 }}>{children}</ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  </Modal>);
