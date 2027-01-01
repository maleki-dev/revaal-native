import React from 'react';
import { View } from 'react-native';

export function Row({ style, ...props }) {
  return <View {...props} style={[{ flexDirection: 'row', alignItems: 'center', gap: 12 }, style]} />;
}
