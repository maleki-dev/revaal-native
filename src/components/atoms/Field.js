import React, { useContext } from 'react';
import { TextInput } from 'react-native';
import { darkColors } from '../../theme';
import { Accent, useTheme } from '../../theme/ThemeContext';
import { right } from '../../utils/ui';
import { cardStyle } from './cardStyle';

export function Field(props) {
  const theme = useTheme();
  const accent = useContext(Accent);
  return <TextInput placeholderTextColor={theme.muted} selectionColor={accent} keyboardAppearance={theme === darkColors ? 'dark' : 'light'} {...props}
    style={[cardStyle(theme), { fontFamily: 'Vazirmatn_400Regular', fontSize: 15, color: theme.ink, textAlign: right, borderColor: accent + '55' }, props.style]} />;
}
