import React, { useEffect, useState } from 'react';
import { Alert, AppState, Image, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts, Vazirmatn_400Regular, Vazirmatn_700Bold, Vazirmatn_900Black } from '@expo-google-fonts/vazirmatn';
import Svg, { Circle } from 'react-native-svg';
import * as L from 'lucide-react-native';
import { calculateStreak, defaultSchedule, isScheduled, persianDay, weekDays } from './src/schedule';
import { defaultCategories, groupHabits } from './src/categories';
import { CategoryForm, HabitForm } from './src/forms';
import { Badge, C, Row, T, card, fa, jDate } from './src/ui';

const dateKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
const startWeek = d => addDays(d, -((d.getDay() + 1) % 7));
const dayName = d => weekDays.find(x => x.value === d.getDay()).short;
const seed = [['water', 'نوشیدن آب کافی', '۸ لیوان آب در روز', 'health'], ['reading', 'مطالعه روزانه', 'حداقل ۲۰ دقیقه', 'learning'], ['exercise', 'ورزش و تحرک', '۳۰ دقیقه فعالیت', 'fitness'], ['sleep', 'خواب به موقع', 'قبل از ساعت ۱۱ شب', 'health']]
  .map(([id, name, description, categoryId]) => ({ id, name, description, categoryId, schedule: defaultSchedule(), status: 'active' }));

function monthDates(today, offset) {
  let start = addDays(today, 1 - persianDay(today));
  for (let i = 0; i > offset; i--) { const p = addDays(start, -1); start = addDays(p, 1 - persianDay(p)); }
  for (let i = 0; i < offset; i++) { let n = addDays(start, 28); while (persianDay(n) !== 1) n = addDays(n, 1); start = n; }
  const dates = [];
  do { dates.push(start); start = addDays(start, 1); } while (persianDay(start) !== 1);
  return dates;
}

function Main() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState(0);
  const [week, setWeek] = useState(0);
  const [month, setMonth] = useState(0);
  const [habit, setHabit] = useState(null);
  const [category, setCategory] = useState(null);
  const [today, setToday] = useState(new Date());

  useEffect(() => {
    AsyncStorage.getItem('roozane')
      .then(v => setData(v ? JSON.parse(v) : { habits: seed, categories: defaultCategories, checks: {} }))
      .catch(() => Alert.alert('خواندن اطلاعات ناموفق بود', 'برنامه را ببند و دوباره باز کن.'));
    const refresh = () => setToday(new Date());
    const sub = AppState.addEventListener('change', refresh);
    const timer = setInterval(refresh, 60000);
    return () => { sub.remove(); clearInterval(timer); };
  }, []);
  useEffect(() => { if (data) AsyncStorage.setItem('roozane', JSON.stringify(data)).catch(() => Alert.alert('ذخیره نشد')); }, [data]);
  if (!data) return null;

  const { habits, categories, checks } = data;
  const save = patch => setData(d => ({ ...d, ...patch }));
  const done = (h, d) => !!checks[dateKey(d)]?.[h.id];
  const toggle = (h, d) => { Haptics.selectionAsync(); const k = dateKey(d); save({ checks: { ...checks, [k]: { ...checks[k], [h.id]: !done(h, d) } } }); };
  const catOf = h => categories.find(c => c.id === h.categoryId) || categories[0];
  const active = habits.filter(h => h.status !== 'paused');
  const dueOn = d => active.filter(h => isScheduled(h, d));
  const rate = dates => { const all = dates.flatMap(d => dueOn(d).map(h => done(h, d))); return all.length ? Math.round(all.filter(Boolean).length / all.length * 100) : 0; };
  const confirm = (title, action) => Alert.alert(title, 'این کار قابل برگشت نیست.', [{ text: 'انصراف', style: 'cancel' }, { text: 'حذف', style: 'destructive', onPress: action }]);
  const removeHabit = h => confirm(`«${h.name}» حذف شود؟`, () => { save({ habits: habits.filter(x => x.id !== h.id) }); setHabit(null); });
  const removeCategory = c => categories.length > 1 && confirm(`دسته «${c.name}» حذف شود؟`, () => {
    const rest = categories.filter(x => x.id !== c.id);
    save({ categories: rest, habits: habits.map(h => h.categoryId === c.id ? { ...h, categoryId: rest[0].id } : h) });
  });
  const upsert = (list, item) => item.id ? list.map(x => x.id === item.id ? item : x) : [...list, { ...item, id: String(Date.now()) }];
  const newHabit = () => setHabit({ name: '', description: '', categoryId: categories[0].id, schedule: defaultSchedule(), status: 'active' });

  const check = (h, d, size) => { const on = done(h, d), due = h.status !== 'paused' && isScheduled(h, d), color = catOf(h).color; return (
    <Pressable key={dateKey(d)} disabled={!due} hitSlop={4} onPress={() => toggle(h, d)} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={`${h.name} ${jDate(d).day}`}
      style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 2, alignItems: 'center', justifyContent: 'center', borderColor: due ? color : C.line, backgroundColor: !due ? C.line : on ? color : C.card }}>
      {on && due && <L.Check size={size * .55} color="#fff" />}
    </Pressable>); };
  const stepper = (label, value, set) => (
    <Row style={[card, { justifyContent: 'space-between' }]}>
      <Pressable hitSlop={12} accessibilityLabel="قبلی" onPress={() => set(value - 1)}><L.ChevronRight color={C.brand} /></Pressable>
      <Pressable onPress={() => set(0)}><T w={700}>{label}</T></Pressable>
      <Pressable hitSlop={12} accessibilityLabel="بعدی" onPress={() => set(value + 1)}><L.ChevronLeft color={C.brand} /></Pressable>
    </Row>);

  let body;
  if (tab === 0) {
    const due = dueOn(today), count = due.filter(h => done(h, today)).length, pct = rate([today]), len = 2 * Math.PI * 52;
    body = <>
      <Row style={[card, { backgroundColor: C.ink, borderWidth: 0, padding: 20, gap: 20 }]}>
        <View style={{ alignItems: 'center', justifyContent: 'center' }}>
          <Svg width={120} height={120} style={{ transform: [{ rotate: '-90deg' }] }}>
            <Circle cx="60" cy="60" r="52" stroke="#ffffff22" strokeWidth="12" fill="none" />
            <Circle cx="60" cy="60" r="52" stroke={C.leaf} strokeWidth="12" fill="none" strokeDasharray={len} strokeDashoffset={len * (1 - pct / 100)} />
          </Svg>
          <T w={900} size={24} color="#fff" style={{ position: 'absolute' }}>{fa(pct)}٪</T>
        </View>
        <View style={{ flex: 1, gap: 8 }}>
          <T w={700} size={18} color="#fff">{fa(count)} از {fa(due.length)} عادت امروز</T>
          <T color={C.leaf}>{fa(calculateStreak(active, checks, today, dateKey, addDays))} روز پشت سر هم</T>
          <T color="#a9c4bd" size={12}>{fa(active.length)} عادت فعال</T>
        </View>
      </Row>
      {due.map(h => <Pressable key={h.id} onPress={() => toggle(h, today)} onLongPress={() => setHabit(h)} style={card}>
        <Row><Badge icon={catOf(h).icon} color={catOf(h).color} />
          <View style={{ flex: 1 }}><T w={700}>{h.name}</T><T size={12} color={C.muted}>{h.description || 'یک قدم برای خودت'}</T></View>
          {check(h, today, 36)}</Row>
      </Pressable>)}
      {!due.length && <T color={C.muted} style={{ textAlign: 'center' }}>برای امروز عادتی نداری. با دکمهٔ + بساز.</T>}
    </>;
  } else if (tab === 1) {
    const days = Array.from({ length: 7 }, (_, i) => addDays(startWeek(today), week * 7 + i));
    body = <>
      {stepper(`${jDate(days[0]).day} ${jDate(days[0]).month} تا ${jDate(days[6]).day} ${jDate(days[6]).month}`, week, setWeek)}
      {habits.map(h => <Pressable key={h.id} onPress={() => setHabit(h)} onLongPress={() => removeHabit(h)} style={[card, { gap: 12 }]}>
        <Row><Badge icon={catOf(h).icon} color={catOf(h).color} /><T w={700} style={{ flex: 1 }}>{h.name}</T>
          {h.status === 'paused' && <T size={12} color={C.danger}>متوقف</T>}<L.Pencil size={18} color={C.muted} /></Row>
        <Row style={{ justifyContent: 'space-between', gap: 0 }}>{days.map(d => <View key={dateKey(d)} style={{ alignItems: 'center' }}>
          <T size={11} color={dateKey(d) === dateKey(today) ? C.brand : C.muted} w={dateKey(d) === dateKey(today) ? 900 : 400}>{dayName(d)} {jDate(d).day}</T>{check(h, d, 36)}</View>)}</Row>
      </Pressable>)}
    </>;
  } else if (tab === 2) {
    body = <>{categories.map(c => <Pressable key={c.id} onPress={() => setCategory(c)} style={card}>
      <Row><Badge icon={c.icon} color={c.color} />
        <View style={{ flex: 1 }}><T w={700}>{c.name}</T><T size={12} color={C.muted}>{fa(groupHabits(habits, categories).find(g => g.category.id === c.id)?.habits.length || 0)} عادت</T></View>
        <Pressable hitSlop={10} accessibilityLabel={`حذف ${c.name}`} onPress={() => removeCategory(c)}><L.Trash2 size={20} color={C.danger} /></Pressable></Row>
    </Pressable>)}</>;
  } else {
    const dates = monthDates(today, month), past = dates.filter(d => dateKey(d) <= dateKey(today));
    const thisWeek = Array.from({ length: 7 }, (_, i) => addDays(startWeek(today), i));
    body = <>
      {stepper(`${jDate(dates[0]).month} ${jDate(dates[0]).year}`, month, setMonth)}
      <View style={[card, { alignItems: 'center' }]}><T w={900} size={40} color={C.brand}>{fa(rate(past))}٪</T>
        <T color={C.muted}>پایبندی ماه، {fa(past.reduce((n, d) => n + dueOn(d).filter(h => done(h, d)).length, 0))} تیک</T></View>
      <View style={card}><T w={700}>روند هفتهٔ جاری</T>
        <Row style={{ alignItems: 'flex-end', gap: 8, marginTop: 12 }}>{thisWeek.map(d => <View key={dateKey(d)} style={{ flex: 1, alignItems: 'center' }}>
          <T size={10}>{fa(rate([d]))}٪</T>
          <View style={{ height: 110, width: '100%', justifyContent: 'flex-end', backgroundColor: C.bg, borderRadius: 8 }}>
            <View style={{ height: `${rate([d])}%`, backgroundColor: C.brand, borderRadius: 8 }} /></View>
          <T size={11}>{dayName(d)}</T></View>)}</Row></View>
    </>;
  }

  const tabs = [['امروز', L.Sun], ['عادت‌ها', L.CircleCheck], ['دسته‌ها', L.Tags], ['گزارش', L.ChartNoAxesCombined]];
  return <SafeAreaView style={{ flex: 1, backgroundColor: C.card }}>
    <Row style={{ padding: 16, justifyContent: 'space-between' }}>
      <Image source={require('./assets/logo.png')} style={{ width: 96, height: 40 }} resizeMode="contain" />
      <T color={C.muted}>{jDate(today).day} {jDate(today).month}</T>
    </Row>
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView key={tab} contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 96 }}>{body}</ScrollView>
      {tab < 3 && <Pressable accessibilityLabel="افزودن" onPress={tab === 2 ? () => setCategory({ name: '', icon: 'Folder', color: C.brand }) : newHabit}
        style={{ position: 'absolute', end: 20, bottom: 20, width: 60, height: 60, borderRadius: 20, backgroundColor: C.brand, alignItems: 'center', justifyContent: 'center', elevation: 5 }}>
        <L.Plus color="#fff" size={28} /></Pressable>}
    </View>
    <Row style={{ gap: 0, paddingVertical: 8 }}>{tabs.map(([label, I], i) => <Pressable key={label} onPress={() => setTab(i)} accessibilityRole="tab" accessibilityState={{ selected: tab === i }} style={{ flex: 1, alignItems: 'center' }}>
      <View style={{ paddingHorizontal: 18, paddingVertical: 4, borderRadius: 14, backgroundColor: tab === i ? C.leaf + '55' : 'transparent' }}><I size={22} color={tab === i ? C.brand : C.muted} /></View>
      <T size={11} w={tab === i ? 700 : 400} color={tab === i ? C.brand : C.muted}>{label}</T></Pressable>)}</Row>
    {habit && <HabitForm initial={{ ...habit, schedule: habit.schedule || defaultSchedule() }} categories={categories} onClose={() => setHabit(null)} onDelete={() => removeHabit(habit)}
      onSave={item => { save({ habits: upsert(habits, item) }); setHabit(null); }} />}
    {category && <CategoryForm initial={category} onClose={() => setCategory(null)} onSave={item => { save({ categories: upsert(categories, item) }); setCategory(null); }} />}
  </SafeAreaView>;
}

export default function App() {
  const [ready] = useFonts({ Vazirmatn_400Regular, Vazirmatn_700Bold, Vazirmatn_900Black });
  return ready ? <SafeAreaProvider><StatusBar style="dark" /><Main /></SafeAreaProvider> : null;
}
