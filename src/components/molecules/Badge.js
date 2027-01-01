import React from 'react';
import { View } from 'react-native';
import { iconFor } from '../../utils/ui';

export function Badge({ icon, color }) {
  const Icon = iconFor(icon);
  return <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: color + '22', alignItems: 'center', justifyContent: 'center' }}><Icon size={22} color={color} /></View>;
}
