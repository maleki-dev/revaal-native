import React, { useEffect, useRef, useState } from 'react';
import { Alert, AppState, FlatList, Image, Pressable, ScrollView, TextInput, View, useColorScheme } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts, Vazirmatn_400Regular, Vazirmatn_700Bold, Vazirmatn_900Black } from '@expo-google-fonts/vazirmatn';
import * as L from 'lucide-react-native';
import { defaultSchedule, isScheduled, persianDay, weekDays } from './src/schedule';
import { defaultCategories, groupHabits, migrateCategories } from './src/categories';
import { CategoryForm, HabitForm, ProgressForm } from './src/forms';
import { progressDone, timeSeconds } from './src/progress';
import { Badge, Row, T, ThemeProvider, accentText, cardStyle, fa, iconFor, jDate, useTheme } from './src/ui';
import { categoryLabelColor, resolveTheme } from './src/theme';

const dateKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
const startWeek = d => addDays(d, -((d.getDay() + 1) % 7));
const dayName = d => weekDays.find(x => x.value === d.getDay()).short;
const todayDark = { background: '#101112', surface: '#1b1c1e', line: '#252628', muted: '#a7a7aa', text: '#f6f6f6', secondary: '#c4c4c7', accent: '#c5325d', done: '#30b969', doneBg: '#123b27', unchecked: '#242527' };
const todayLight = { background: '#f7f8f8', surface: '#e9edec', line: '#e0e7e4', muted: '#5f706a', text: '#162e28', secondary: '#536962', accent: '#b52650', done: '#087b47', doneBg: '#d4efe0', unchecked: '#e5e9e7' };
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

function Main({ themeMode, onThemeChange }) {
  const C = useTheme(), card = cardStyle(C), todayColors = C.isDark ? todayDark : todayLight;
  const [data, setData] = useState(null);
  const [tab, setTab] = useState(0);
  const [week, setWeek] = useState(0);
  const [month, setMonth] = useState(0);
  const [habit, setHabit] = useState(null);
  const [category, setCategory] = useState(null);
  const [progressEntry, setProgressEntry] = useState(null);
  const [today, setToday] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [showSearch, setShowSearch] = useState(false);
  const [query, setQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [kindFilter, setKindFilter] = useState('all');
  const datesRef = useRef(null);

  useEffect(() => {
    AsyncStorage.getItem('roozane')
      .then(v => setData(v ? migrateCategories(JSON.parse(v)) : { habits: seed, categories: defaultCategories, checks: {}, categoryDefaultsVersion: 2 }))
      .catch(() => Alert.alert('خواندن اطلاعات ناموفق بود', 'برنامه را ببند و دوباره باز کن.'));
    const refresh = () => setToday(new Date());
    const sub = AppState.addEventListener('change', refresh);
    const timer = setInterval(refresh, 60000);
    return () => { sub.remove(); clearInterval(timer); };
  }, []);
  useEffect(() => { if (data) AsyncStorage.setItem('roozane', JSON.stringify(data)).catch(() => Alert.alert('ذخیره نشد')); }, [data]);
  if (!data) return null;

  const { habits, categories, checks } = data;
  const progress = data.progress || {};
  const save = patch => setData(d => ({ ...d, ...patch }));
  const done = (h, d) => !!checks[dateKey(d)]?.[h.id];
  const toggle = (h, d) => { Haptics.selectionAsync(); const k = dateKey(d); save({ checks: { ...checks, [k]: { ...checks[k], [h.id]: !done(h, d) } } }); };
  const record = (h, d) => h.kind === 'task' || !h.evaluator || h.evaluator === 'yesno' ? toggle(h, d) : setProgressEntry({ activity: h, date: dateKey(d) });
  const catOf = h => categories.find(c => c.id === h.categoryId) || categories[0];
  const active = habits.filter(h => h.status !== 'paused');
  const dueOn = d => active.filter(h => isScheduled(h, d));
  const tracked = active.filter(h => !h.kind || h.kind === 'habit');
  const trackedDue = d => tracked.filter(h => isScheduled(h, d));
  const rate = dates => { const all = dates.flatMap(d => trackedDue(d).map(h => done(h, d))); return all.length ? Math.round(all.filter(Boolean).length / all.length * 100) : 0; };
  const confirm = (title, action) => Alert.alert(title, 'این کار قابل برگشت نیست.', [{ text: 'انصراف', style: 'cancel' }, { text: 'حذف', style: 'destructive', onPress: action }]);
  const removeHabit = h => confirm(`«${h.name}» حذف شود؟`, () => { save({ habits: habits.filter(x => x.id !== h.id) }); setHabit(null); });
  const removeCategory = c => categories.length > 1 && confirm(`دسته «${c.name}» حذف شود؟`, () => {
    const rest = categories.filter(x => x.id !== c.id);
    save({ categories: rest, habits: habits.map(h => h.categoryId === c.id ? { ...h, categoryId: rest[0].id } : h) });
  });
  const upsert = (list, item) => item.id ? list.map(x => x.id === item.id ? item : x) : [...list, { ...item, id: String(Date.now()) }];
  const newHabit = () => setHabit({ name: '', description: '', categoryId: categories[0].id, schedule: defaultSchedule(), status: 'active', startDate: dateKey(tab === 0 && selectedDate ? selectedDate : today), endDate: '' });

  const check = (h, d, size) => { const on = done(h, d), due = h.status !== 'paused' && isScheduled(h, d), color = catOf(h).color; return (
    <Pressable key={dateKey(d)} disabled={!due} hitSlop={4} onPress={() => record(h, d)} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={`${h.name} ${jDate(d).day}`}
      style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 2, alignItems: 'center', justifyContent: 'center', borderColor: due ? color : C.line, backgroundColor: !due ? C.line : on ? color : C.card }}>
      {on && due && <L.Check size={size * .55} color={accentText(color)} />}
    </Pressable>); };
  const stepper = (label, value, set) => (
    <Row style={[card, { justifyContent: 'space-between' }]}>
      <Pressable hitSlop={12} accessibilityLabel="قبلی" onPress={() => set(value - 1)}><L.ChevronRight color={C.brand} /></Pressable>
      <Pressable onPress={() => set(0)}><T w={700}>{label}</T></Pressable>
      <Pressable hitSlop={12} accessibilityLabel="بعدی" onPress={() => set(value + 1)}><L.ChevronLeft color={C.brand} /></Pressable>
    </Row>);

  let body, todayHeader;
  if (tab === 0) {
    const selected = selectedDate || today;
    const isToday = dateKey(selected) === dateKey(today);
    const dates = Array.from({ length: 731 }, (_, index) => addDays(today, index - 365));
    const normalizedQuery = query.trim().toLocaleLowerCase();
    const due = dueOn(selected).filter(h => {
      const kind = h.kind || 'habit';
      return (kindFilter === 'all' || kind === kindFilter) && (!normalizedQuery || `${h.name} ${h.description || ''}`.toLocaleLowerCase().includes(normalizedQuery));
    });
    const jumpToToday = () => { setSelectedDate(null); datesRef.current?.scrollToIndex({ index: 365, viewPosition: 0.5, animated: true }); };
    todayHeader = <>
      <Row style={{ paddingHorizontal: 18, paddingTop: 12, paddingBottom: 18 }}>
        <View style={{ flex: 1 }}><T w={900} size={23} color={todayColors.text}>{isToday ? 'امروز' : `${jDate(selected).day} ${jDate(selected).month}`}</T><T size={11} color={todayColors.muted}>{jDate(selected).month} {jDate(selected).year}</T></View>
        <Pressable accessibilityRole="button" accessibilityLabel="جست‌وجو" onPress={() => { setShowSearch(!showSearch); if (showSearch) setQuery(''); }} hitSlop={8}><L.Search size={23} color={showSearch ? todayColors.accent : todayColors.muted} /></Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="فیلتر فعالیت‌ها" onPress={() => setShowFilters(!showFilters)} hitSlop={8}><L.ListFilter size={23} color={showFilters || kindFilter !== 'all' ? todayColors.accent : todayColors.muted} /></Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="بازگشت به امروز" onPress={jumpToToday} hitSlop={8}><L.CalendarDays size={23} color={todayColors.muted} /></Pressable>
      </Row>
      {showSearch && <TextInput accessibilityLabel="جست‌وجوی فعالیت‌ها" value={query} onChangeText={setQuery} placeholder="جست‌وجوی فعالیت‌ها" placeholderTextColor={todayColors.muted} selectionColor={todayColors.accent} keyboardAppearance={C.isDark ? 'dark' : 'light'} style={{ marginHorizontal: 16, marginBottom: 12, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 12, color: todayColors.text, backgroundColor: todayColors.surface, fontFamily: 'Vazirmatn_400Regular', textAlign: 'right' }} />}
      {showFilters && <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 12, gap: 8 }}>{[['all', 'همه'], ['habit', 'عادت'], ['recurring', 'کار تکراری'], ['task', 'کار']].map(([value, label]) => <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: kindFilter === value }} onPress={() => setKindFilter(value)} style={{ paddingHorizontal: 14, paddingVertical: 7, borderRadius: 12, backgroundColor: kindFilter === value ? todayColors.accent : todayColors.surface }}><T color={kindFilter === value ? '#fff' : todayColors.muted} size={12}>{label}</T></Pressable>)}</ScrollView>}
      <FlatList key={dateKey(today)} ref={datesRef} horizontal data={dates} initialScrollIndex={362} getItemLayout={(_, index) => ({ length: 68, offset: 68 * index, index })} keyExtractor={dateKey} showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ paddingBottom: 12 }} renderItem={({ item: date }) => {
        const selectedDay = dateKey(date) === dateKey(selected);
        return <Pressable accessibilityRole="button" accessibilityLabel={`${weekDays.find(day => day.value === date.getDay()).label} ${jDate(date).day} ${jDate(date).month}`} accessibilityState={{ selected: selectedDay }} onPress={() => setSelectedDate(dateKey(date) === dateKey(today) ? null : date)} style={{ width: 60, height: 80, marginHorizontal: 4, borderRadius: 19, backgroundColor: selectedDay ? todayColors.accent : todayColors.surface, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
          <T size={11} color={selectedDay ? '#fff' : todayColors.muted}>{dayName(date)}</T><T size={22} w={selectedDay ? 900 : 400} color={selectedDay ? '#fff' : todayColors.text}>{jDate(date).day}</T>
          {selectedDay && <View style={{ position: 'absolute', bottom: 0, width: 19, height: 3, borderRadius: 2, backgroundColor: '#ffffffaa' }} />}
        </Pressable>;
      }} />
    </>;
    body = <>
      {due.map(h => {
        const categoryForItem = catOf(h), Icon = iconFor(categoryForItem.icon), completed = done(h, selected);
        const current = progress[dateKey(selected)]?.[h.id];
        const numeric = h.kind !== 'task' && h.evaluator === 'numeric';
        return <Pressable key={h.id} accessibilityRole="button" accessibilityLabel={`${h.name}، ${completed ? 'انجام شده' : 'انجام نشده'}`} onPress={() => record(h, selected)} onLongPress={() => setHabit(h)} style={{ paddingVertical: 17, borderBottomWidth: 1, borderColor: todayColors.line }}>
          <Row style={{ gap: 14 }}>
            <View style={{ width: 46, height: 46, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: categoryForItem.color }}><Icon size={24} color={accentText(categoryForItem.color)} /></View>
            <View style={{ flex: 1, alignItems: 'flex-start', gap: 3 }}>
              <T size={16} w={700} color={todayColors.text} numberOfLines={1}>{h.name}</T>
              <Row style={{ gap: 7, flexWrap: 'wrap' }}><View style={{ paddingHorizontal: 6, borderRadius: 5, backgroundColor: categoryForItem.color + '28' }}><T size={11} color={categoryLabelColor(categoryForItem.color, C.isDark)}>{h.kind === 'task' ? 'کار' : h.kind === 'recurring' ? 'کار تکراری' : 'عادت'}</T></View>
                {numeric && <T size={12} color={todayColors.secondary} style={{ writingDirection: 'ltr' }}>{current == null || current === '' ? '—' : fa(current)}{h.operator !== 'any' && h.goal !== '' && h.goal != null ? ` / ${fa(h.goal)}` : ''}{h.unit ? ` ${h.unit}` : ''}</T>}</Row>
            </View>
            <View style={{ width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: completed ? todayColors.doneBg : todayColors.unchecked }}>{completed && <L.Check size={23} strokeWidth={3} color={todayColors.done} />}</View>
          </Row>
        </Pressable>;
      })}
      {!due.length && <T color={todayColors.muted} style={{ textAlign: 'center', marginTop: 48 }}>{query || kindFilter !== 'all' ? 'فعالیتی با این فیلتر پیدا نشد.' : 'برای این روز فعالیتی نداری.'}</T>}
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
        <View style={{ flex: 1 }}><T w={700}>{c.name}</T><T size={12} color={C.muted}>{fa(groupHabits(habits.filter(h => h.kind !== 'task'), categories).find(g => g.category.id === c.id)?.habits.length || 0)} فعالیت تکراری</T></View>
        <Pressable hitSlop={10} accessibilityLabel={`حذف ${c.name}`} onPress={() => removeCategory(c)}><L.Trash2 size={20} color={C.danger} /></Pressable></Row>
    </Pressable>)}</>;
  } else if (tab === 3) {
    const dates = monthDates(today, month), past = dates.filter(d => dateKey(d) <= dateKey(today));
    const thisWeek = Array.from({ length: 7 }, (_, i) => addDays(startWeek(today), i));
    body = <>
      {stepper(`${jDate(dates[0]).month} ${jDate(dates[0]).year}`, month, setMonth)}
      <View style={[card, { alignItems: 'center' }]}><T w={900} size={40} color={C.brand}>{fa(rate(past))}٪</T>
        <T color={C.muted}>پایبندی ماه، {fa(past.reduce((n, d) => n + trackedDue(d).filter(h => done(h, d)).length, 0))} تیک</T></View>
      <View style={card}><T w={700}>روند هفتهٔ جاری</T>
        <Row style={{ alignItems: 'flex-end', gap: 8, marginTop: 12 }}>{thisWeek.map(d => <View key={dateKey(d)} style={{ flex: 1, alignItems: 'center' }}>
          <T size={10}>{fa(rate([d]))}٪</T>
          <View style={{ height: 110, width: '100%', justifyContent: 'flex-end', backgroundColor: C.bg, borderRadius: 8 }}>
            <View style={{ height: `${rate([d])}%`, backgroundColor: C.brand, borderRadius: 8 }} /></View>
          <T size={11}>{dayName(d)}</T></View>)}</Row></View>
    </>;
  } else {
    body = <>
      <T w={900} size={22}>تنظیمات</T>
      <View style={[card, { gap: 14 }]}>
        <Row><L.Palette size={22} color={C.brand} /><View style={{ flex: 1 }}><T w={700} size={16}>ظاهر برنامه</T><T size={12} color={C.muted}>رنگ برنامه را انتخاب کن</T></View></Row>
        {[['system', 'همگام با دستگاه', 'با تغییر ظاهر دستگاه تغییر می‌کند', L.Smartphone], ['light', 'روشن', 'همیشه روشن', L.Sun], ['dark', 'تاریک', 'همیشه تاریک', L.Moon]].map(([mode, label, description, Icon]) => <Pressable key={mode} accessibilityRole="radio" accessibilityState={{ checked: themeMode === mode }} onPress={() => onThemeChange(mode)} style={{ borderWidth: 1, borderColor: themeMode === mode ? C.brand : C.line, backgroundColor: themeMode === mode ? C.brand + '18' : C.card, borderRadius: 15, padding: 13 }}>
          <Row><Icon size={21} color={themeMode === mode ? C.brand : C.muted} /><View style={{ flex: 1 }}><T w={700}>{label}</T><T size={12} color={C.muted}>{description}</T></View><View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: themeMode === mode ? C.brand : C.muted, alignItems: 'center', justifyContent: 'center' }}>{themeMode === mode && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: C.brand }} />}</View></Row>
        </Pressable>)}
      </View>
    </>;
  }

  const tabs = [['امروز', L.ListChecks], ['فعالیت‌ها', L.CircleCheck], ['دسته‌ها', L.Tags], ['گزارش', L.ChartNoAxesCombined], ['تنظیمات', L.Settings]];
  const todayView = tab === 0;
  return <SafeAreaView style={{ flex: 1, backgroundColor: todayView ? todayColors.background : C.card }}>
    <StatusBar style={C.isDark ? 'light' : 'dark'} />
    {!todayView && <Row style={{ padding: 16, justifyContent: 'space-between' }}>
      <Image source={require('./assets/logo.png')} style={{ width: 96, height: 40, tintColor: C.isDark ? C.ink : undefined }} resizeMode="contain" />
      <T color={C.muted}>{jDate(today).day} {jDate(today).month}</T>
    </Row>}
    <View style={{ flex: 1, backgroundColor: todayView ? todayColors.background : C.bg }}>
      {todayHeader}
      <ScrollView key={tab} keyboardShouldPersistTaps="handled" contentContainerStyle={todayView ? { paddingHorizontal: 16, paddingBottom: 100, flexGrow: 1 } : { padding: 16, gap: 12, paddingBottom: 96 }}>{body}</ScrollView>
      {tab < 3 && <Pressable accessibilityLabel="افزودن" onPress={tab === 2 ? () => setCategory({ name: '', icon: 'Folder', color: C.brand }) : newHabit}
        style={{ position: 'absolute', end: 20, bottom: 20, width: todayView ? 68 : 60, height: todayView ? 68 : 60, borderRadius: 20, backgroundColor: todayView ? todayColors.accent : C.brand, alignItems: 'center', justifyContent: 'center', elevation: 5 }}>
        <L.Plus color={todayView ? '#fff' : accentText(C.brand)} size={28} /></Pressable>}
    </View>
    <Row style={{ gap: 0, paddingTop: 8, paddingBottom: 6, borderTopWidth: 1, borderColor: todayView ? todayColors.line : C.line, backgroundColor: todayView ? todayColors.surface : C.card }}>{tabs.map(([label, I], i) => <Pressable key={label} onPress={() => setTab(i)} accessibilityRole="tab" accessibilityState={{ selected: tab === i }} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2, minHeight: 54 }}>
      <View style={{ paddingHorizontal: 12, paddingVertical: 4, borderRadius: 15, backgroundColor: todayView && tab === i ? todayColors.accent + '33' : 'transparent' }}><I size={22} strokeWidth={tab === i ? 2.6 : 1.8} color={tab === i ? (todayView ? todayColors.accent : C.brand) : (todayView ? todayColors.muted : C.muted)} /></View>
      <T size={11} w={tab === i ? 700 : 400} color={tab === i ? (todayView ? todayColors.accent : C.brand) : (todayView ? todayColors.muted : C.muted)}>{label}</T></Pressable>)}</Row>
    {habit && <HabitForm initial={{ ...habit, startDate: habit.startDate || '1970-01-01', schedule: habit.schedule || defaultSchedule() }} categories={categories} onClose={() => setHabit(null)} onDelete={() => removeHabit(habit)} onCreateCategory={item => { const created = { ...item, id: String(Date.now()) }; save({ categories: [...categories, created] }); return created; }}
      onSave={item => { save({ habits: upsert(habits, item) }); setHabit(null); }} />}
    {progressEntry && <ProgressForm activity={progressEntry.activity} category={catOf(progressEntry.activity)} initial={progress[progressEntry.date]?.[progressEntry.activity.id]} onClose={() => setProgressEntry(null)} onSave={value => {
      const { activity, date } = progressEntry;
      if (activity.evaluator === 'timer' && value !== '' && timeSeconds(value) === null) return Alert.alert('زمان را به صورت دقیقه:ثانیه وارد کن');
      if (activity.evaluator === 'numeric' && value !== '' && (!String(value).trim() || !Number.isFinite(Number(value)) || Number(value) < 0)) return Alert.alert('عدد معتبر وارد کن');
      save({ progress: { ...progress, [date]: { ...progress[date], [activity.id]: value } }, checks: { ...checks, [date]: { ...checks[date], [activity.id]: progressDone(activity, value) } } }); setProgressEntry(null);
    }} />}
    {category && <CategoryForm initial={category} onClose={() => setCategory(null)} onSave={item => { save({ categories: upsert(categories, item) }); setCategory(null); }} />}
  </SafeAreaView>;
}

export default function App() {
  const [ready] = useFonts({ Vazirmatn_400Regular, Vazirmatn_700Bold, Vazirmatn_900Black });
  const systemTheme = useColorScheme();
  const [themeMode, setThemeMode] = useState('system');
  const [themeReady, setThemeReady] = useState(false);
  const pendingThemeWrite = useRef(Promise.resolve());
  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem('roozane.theme').then(value => { if (mounted && ['system', 'light', 'dark'].includes(value)) setThemeMode(value); })
      .catch(() => { if (mounted) Alert.alert('خواندن تنظیمات ظاهر ناموفق بود'); })
      .finally(() => { if (mounted) setThemeReady(true); });
    return () => { mounted = false; };
  }, []);
  const onThemeChange = mode => {
    setThemeMode(mode);
    pendingThemeWrite.current = pendingThemeWrite.current.then(() => AsyncStorage.setItem('roozane.theme', mode)).catch(() => Alert.alert('ذخیره تنظیمات ظاهر ناموفق بود'));
  };
  return ready && themeReady ? <SafeAreaProvider><ThemeProvider dark={resolveTheme(themeMode, systemTheme) === 'dark'}><Main themeMode={themeMode} onThemeChange={onThemeChange} /></ThemeProvider></SafeAreaProvider> : null;
}
