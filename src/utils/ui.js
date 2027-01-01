import { I18nManager } from 'react-native';
import * as L from 'lucide-react-native';
import { toJalaali } from 'jalaali-js';

export const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
const months = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
export const jDate = d => { const j = toJalaali(d); return { day: fa(j.jd), month: months[j.jm - 1], year: fa(j.jy) }; };
export const iconFor = name => L[name] || L.Sparkles;
export const right = I18nManager.isRTL ? 'left' : 'right';
export const accentText = color => {
  const rgb = [1, 3, 5].map(index => parseInt(color.slice(index, index + 2), 16) / 255).map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  const luminance = rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
  return luminance > 0.179 ? '#000' : '#fff';
};

