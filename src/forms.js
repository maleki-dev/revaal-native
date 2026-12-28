import React, { useState } from 'react';
import { Alert, View } from 'react-native';
import { Pressable } from 'react-native';
import { weekDays } from './schedule';
import { iconKeywords, normalizeSearch } from './iconKeywords';
import { Badge, Button, C, Chip, Field, Row, Sheet, T, fa, iconFor } from './ui';

const wrap = { flexWrap: 'wrap', gap: 8 };
const flip = (list = [], v) => list.includes(v) ? list.filter(x => x !== v) : [...list, v];
const colors = ['#e56b73', '#ef8d61', '#d7a24b', '#69a475', '#04705f', '#4fa99b', '#7189d4', '#b07cc6', '#d478a1', '#6b7f8c'];

export function HabitForm({ initial, categories, onSave, onDelete, onClose }) {
  const [d, setD] = useState(initial);
  const s = d.schedule;
  const set = patch => setD({ ...d, ...patch });
  const setS = patch => set({ schedule: { ...s, ...patch } });
  const toggleDay = v => { const days = flip(s.days, v); setS({ days, occurrences: days.length ? s.occurrences : [] }); };
  return <Sheet title={initial.id ? 'ویرایش عادت' : 'عادت تازه'} onClose={onClose}>
    <Field value={d.name} onChangeText={name => set({ name })} maxLength={40} placeholder="نام عادت" />
    <Field value={d.description} onChangeText={description => set({ description })} maxLength={60} placeholder="توضیحات (اختیاری)" />
    <T w={700}>دسته‌بندی</T>
    <Row style={wrap}>{categories.map(c => <Chip key={c.id} label={c.name} on={d.categoryId === c.id} onPress={() => set({ categoryId: c.id })} />)}</Row>
    <T w={700}>زمان‌بندی</T>
    <Row style={wrap}>{[['daily', 'هر روز'], ['weekly', 'روزهای هفته'], ['monthly', 'روزهای ماه']].map(([v, l]) =>
      <Chip key={v} label={l} on={s.type === v} onPress={() => set({ schedule: { type: v, days: [], occurrences: [] } })} />)}</Row>
    {s.type !== 'daily' && <>
      <T color={C.muted} size={12}>بدون انتخاب، عادت هر روز تکرار می‌شود.</T>
      <Row style={wrap}>{s.type === 'weekly'
        ? weekDays.map(x => <Chip key={x.value} label={x.label} on={s.days.includes(x.value)} onPress={() => toggleDay(x.value)} />)
        : Array.from({ length: 31 }, (_, i) => <Chip key={i} label={fa(i + 1)} on={s.days.includes(i + 1)} onPress={() => toggleDay(i + 1)} />)}</Row>
    </>}
    {s.type === 'weekly' && s.days.length > 0 && <>
      <T color={C.muted} size={12}>نوبت در ماه (اختیاری)</T>
      <Row style={wrap}>{['اول', 'دوم', 'سوم', 'چهارم', 'پنجم'].map((l, i) =>
        <Chip key={l} label={l} on={!!s.occurrences?.includes(i + 1)} onPress={() => setS({ occurrences: flip(s.occurrences, i + 1) })} />)}</Row>
    </>}
    <Row><Chip label="فعال" on={d.status !== 'paused'} onPress={() => set({ status: 'active' })} /><Chip label="متوقف" on={d.status === 'paused'} onPress={() => set({ status: 'paused' })} /></Row>
    <Button label="ذخیره" onPress={() => d.name.trim() ? onSave({ ...d, name: d.name.trim() }) : Alert.alert('نام عادت را بنویس')} />
    {initial.id && <Button danger label="حذف عادت" onPress={onDelete} />}
  </Sheet>;
}

export function CategoryForm({ initial, onSave, onClose }) {
  const [d, setD] = useState(initial);
  const [q, setQ] = useState('');
  const icons = Object.keys(iconKeywords).filter(n => normalizeSearch(`${n} ${iconKeywords[n]}`).includes(normalizeSearch(q)));
  const valid = /^#[0-9a-f]{6}$/i.test(d.color);
  return <Sheet title={initial.id ? 'ویرایش دسته' : 'دسته تازه'} onClose={onClose}>
    <Row><Badge icon={d.icon} color={valid ? d.color : C.muted} /><Field style={{ flex: 1 }} value={d.name} maxLength={30} placeholder="نام دسته" onChangeText={name => setD({ ...d, name })} /></Row>
    <Row style={wrap}>{colors.map(c => <Pressable key={c} accessibilityLabel={c} onPress={() => setD({ ...d, color: c })}
      style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c, borderWidth: d.color === c ? 4 : 0, borderColor: C.ink }} />)}</Row>
    <Field value={d.color} maxLength={7} autoCapitalize="none" onChangeText={color => setD({ ...d, color })} style={{ textAlign: 'center' }} />
    <Button label="ذخیره" onPress={() => d.name.trim() && valid ? onSave({ ...d, name: d.name.trim() }) : Alert.alert('نام و رنگ معتبر وارد کن')} />
    <Field value={q} onChangeText={setQ} placeholder="جست‌وجوی آیکون" />
    <Row style={wrap}>{icons.map(n => { const I = iconFor(n); return (
      <Pressable key={n} accessibilityLabel={iconKeywords[n]} onPress={() => setD({ ...d, icon: n })}
        style={{ padding: 12, borderRadius: 12, backgroundColor: d.icon === n ? C.leaf : C.card }}><I size={22} color={C.ink} /></Pressable>); })}</Row>
  </Sheet>;
}
