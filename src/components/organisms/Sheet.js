import React from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as L from 'lucide-react-native';
import { Accent, useTheme } from '../../theme/ThemeContext';
import { Row, T } from '@/atoms';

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
