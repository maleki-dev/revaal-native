export const lightColors = { isDark: false, ink: '#0d2f2a', muted: '#66807a', brand: '#04705f', leaf: '#6fdc8c', bg: '#f2f7f5', card: '#ffffff', line: '#dce9e4', danger: '#c4434d' };
export const darkColors = { isDark: true, ink: '#f3f5f4', muted: '#a6b4b0', brand: '#6fdcaa', leaf: '#245847', bg: '#101816', card: '#1b2825', line: '#31413c', danger: '#ee7a83' };

export function resolveTheme(preference, systemTheme) {
  return preference === 'light' || preference === 'dark' ? preference : systemTheme === 'dark' ? 'dark' : 'light';
}

export function categoryLabelColor(color, dark) {
  const channels = [1, 3, 5].map(index => parseInt(color.slice(index, index + 2), 16));
  return `#${channels.map(channel => Math.round(dark ? channel + (255 - channel) * 0.55 : channel * 0.42).toString(16).padStart(2, '0')).join('')}`;
}
