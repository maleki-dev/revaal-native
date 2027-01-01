import React, { useState } from "react";
import { Alert, KeyboardAvoidingView, Modal, ScrollView, TextInput, View } from "react-native";
import { Pressable } from "react-native";
import { Check, ChevronLeft, Minus, Plus, X } from "lucide-react-native";
import { weekDays } from "./schedule";
import { iconKeywords, normalizeSearch } from "./iconKeywords";
import { Badge, Button, Chip, Field, Row, Sheet, T, accentText, fa, iconFor, useTheme } from "./ui";

const wrap = { flexWrap: "wrap", gap: 8 };
const flip = (list = [], v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
const colors = ["#e56b73", "#ef8d61", "#d7a24b", "#69a475", "#04705f", "#4fa99b", "#7189d4", "#b07cc6", "#d478a1", "#6b7f8c"];

function CategoryIcon({ category }) {
  const Icon = iconFor(category.icon);
  return <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: category.color, alignItems: "center", justifyContent: "center" }}><Icon size={23} color={accentText(category.color)} /></View>;
}

function CategoryCreateSheet({ onClose, onSave }) {
  const C = useTheme();
  const [category, setCategory] = useState({ name: "", icon: "Sparkles", color: C.brand });
  const [screen, setScreen] = useState("main");
  const [query, setQuery] = useState("");
  const icons = Object.keys(iconKeywords).filter((name) => normalizeSearch(`${name} ${iconKeywords[name]}`).includes(normalizeSearch(query)));
  const palette = ["#df3739", "#e74768", "#c42da2", "#9960db", "#4b6bd8", "#38a4ad", "#31a47b", "#46a864", "#73af36", "#9cad35", "#f39a17", "#f08720", "#d36d39", "#d54f3e", C.brand, ...colors];
  const close = () => screen === "main" ? onClose() : setScreen("main");
  return <Modal transparent animationType="slide" onRequestClose={close}>
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, justifyContent: "flex-end" }}>
      <Pressable accessibilityLabel="بستن" onPress={onClose} style={{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0, backgroundColor: "#0d2f2a99" }} />
      <View accessibilityViewIsModal style={{ maxHeight: "85%", backgroundColor: C.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingTop: 16, paddingBottom: 24 }}>
        <Row style={{ paddingHorizontal: 18, paddingBottom: 14, borderBottomWidth: 1, borderColor: C.line }}>
          <CategoryIcon category={category} /><T w={900} size={18} style={{ flex: 1 }}>{screen === "icon" ? "انتخاب آیکون" : screen === "color" ? "انتخاب رنگ" : "دسته تازه"}</T>
          <Pressable accessibilityRole="button" accessibilityLabel={screen === "main" ? "بستن" : "بازگشت"} hitSlop={10} onPress={close}><X color={C.muted} size={22} /></Pressable>
        </Row>
        {screen === "main" ? <>
          <View style={{ paddingHorizontal: 18, paddingTop: 16, gap: 10 }}><T w={700}>نام دسته</T><Field value={category.name} onChangeText={(name) => setCategory({ ...category, name })} maxLength={30} placeholder="مثلاً سلامتی" /></View>
          <Pressable accessibilityRole="button" onPress={() => setScreen("icon")} style={{ paddingHorizontal: 18, paddingVertical: 16, borderBottomWidth: 1, borderColor: C.line }}><Row><T w={700} style={{ flex: 1 }}>آیکون دسته</T><CategoryIcon category={category} /><ChevronLeft color={C.muted} size={20} /></Row></Pressable>
          <Pressable accessibilityRole="button" onPress={() => setScreen("color")} style={{ paddingHorizontal: 18, paddingVertical: 16, borderBottomWidth: 1, borderColor: C.line }}><Row><T w={700} style={{ flex: 1 }}>رنگ دسته</T><View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: category.color }} /><ChevronLeft color={C.muted} size={20} /></Row></Pressable>
          <Pressable accessibilityRole="button" onPress={() => category.name.trim() ? onSave({ ...category, name: category.name.trim() }) : Alert.alert("نام دسته را بنویس")} style={{ marginHorizontal: 18, marginTop: 16, padding: 14, backgroundColor: category.color, borderRadius: 15 }}><T w={700} color={accentText(category.color)} style={{ textAlign: "center" }}>ساخت دسته</T></Pressable>
        </> : screen === "icon" ? <View style={{ padding: 18, gap: 12 }}>
          <Field value={query} onChangeText={setQuery} placeholder="جست‌وجوی آیکون" />
          <ScrollView keyboardShouldPersistTaps="handled" style={{ maxHeight: 280 }} contentContainerStyle={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {icons.map((name) => { const Icon = iconFor(name); return <Pressable key={name} accessibilityRole="radio" accessibilityLabel={iconKeywords[name]} accessibilityState={{ checked: category.icon === name }} onPress={() => { setCategory({ ...category, icon: name }); setScreen("main"); }} style={{ width: 48, height: 48, borderRadius: 13, alignItems: "center", justifyContent: "center", backgroundColor: category.icon === name ? category.color + "33" : C.bg }}><Icon size={22} color={C.ink} /></Pressable>; })}
            {!icons.length && <T color={C.muted}>آیکونی پیدا نشد.</T>}
          </ScrollView>
        </View> : <View style={{ padding: 18, gap: 14 }}><T color={C.muted}>رنگ دلخواهت را انتخاب کن</T><View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>{[...new Set(palette)].map((color) => <Pressable key={color} accessibilityRole="radio" accessibilityLabel={`رنگ ${color}`} accessibilityState={{ checked: category.color === color }} onPress={() => { setCategory({ ...category, color }); setScreen("main"); }} style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: color, alignItems: "center", justifyContent: "center" }}>{category.color === color && <Check size={22} color={accentText(color)} strokeWidth={3} />}</Pressable>)}</View></View>}
      </View>
    </KeyboardAvoidingView>
  </Modal>;
}

export function HabitForm({ initial, categories, onSave, onDelete, onClose, onCreateCategory }) {
  const C = useTheme();
  const [d, setD] = useState({ kind: "habit", evaluator: "yesno", operator: "atLeast", goal: "", unit: "", items: [], ...initial });
  const [step, setStep] = useState(initial.id ? "details" : "kind");
  const [item, setItem] = useState("");
  const [creatingCategory, setCreatingCategory] = useState(false);
  const s = d.schedule;
  const set = (patch) => setD({ ...d, ...patch });
  const setS = (patch) => set({ schedule: { ...s, ...patch } });
  const toggleDay = (v) => {
    const days = flip(s.days, v);
    setS({ days, occurrences: days.length ? s.occurrences : [] });
  };
  const validDate = (value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T12:00:00`);
    return !Number.isNaN(date.getTime()) && date.getFullYear() === Number(value.slice(0, 4)) && date.getMonth() + 1 === Number(value.slice(5, 7)) && date.getDate() === Number(value.slice(8, 10));
  };
  const finish = () => {
    if (!validDate(d.startDate) || (d.endDate && (!validDate(d.endDate) || d.endDate < d.startDate))) return Alert.alert("تاریخ معتبر وارد کن", "تاریخ‌ها را به صورت YYYY-MM-DD میلادی وارد کن؛ پایان نباید پیش از شروع باشد.");
    onSave({ ...d, name: d.name.trim() });
  };
  const nextDetails = () => {
    if (!d.name.trim()) return Alert.alert("نام را بنویس");
    if (d.kind !== "task" && d.evaluator === "checklist" && !d.items.length) return Alert.alert("حداقل یک مورد به فهرست اضافه کن");
    if (d.kind !== "task" && ["numeric", "timer"].includes(d.evaluator) && d.operator !== "any") {
      if (d.evaluator === "numeric" && (!String(d.goal).trim() || !Number.isFinite(Number(d.goal)) || Number(d.goal) < 0)) return Alert.alert("هدف عددی معتبر وارد کن");
      if (d.evaluator === "timer" && !/^\d+:([0-5]\d)$/.test(d.goal)) return Alert.alert("زمان را به صورت دقیقه:ثانیه وارد کن");
    }
    if (d.kind === "task") finish();
    else setStep("schedule");
  };
  const back = () => {
    if (step === "kind" || (initial.id && step === "details")) return onClose();
    setStep(step === "category" ? "kind" : step === "evaluator" ? "category" : step === "details" ? (d.kind === "task" ? "kind" : "evaluator") : "details");
  };
  const steps = initial.id ? (d.kind === "task" ? ["details"] : ["details", "schedule"]) : (d.kind === "task" && step !== "kind" ? ["kind", "details"] : ["kind", "category", "evaluator", "details", "schedule"]);
  const currentStep = steps.indexOf(step) + 1;
  const accent = d.kind !== "task" && step !== "kind" && step !== "category" ? categories.find((category) => category.id === d.categoryId)?.color || C.brand : C.brand;
  return (
    <Sheet accent={accent} title={initial.id ? "ویرایش فعالیت" : "فعالیت تازه"} onClose={onClose} footer={<>
      {step === "details" && <Button label={d.kind === "task" ? "ذخیره" : "ادامه"} onPress={nextDetails} />}
      {step === "schedule" && <Button label="ذخیره" onPress={finish} />}
      <Button label="بازگشت" onPress={back} />
      {initial.id && <Button danger label="حذف فعالیت" onPress={onDelete} />}
    </>}>
      <View accessibilityLabel={`مرحله ${fa(currentStep)} از ${fa(steps.length)}`} style={{ gap: 6 }}>
        <T size={12} color={C.muted}>مرحله {fa(currentStep)} از {fa(steps.length)}</T>
        <View style={{ height: 6, borderRadius: 3, backgroundColor: accent + "33", overflow: "hidden" }}><View style={{ height: 6, width: `${currentStep / steps.length * 100}%`, backgroundColor: accent }} /></View>
      </View>
      {step === "kind" && (
        <>
          <T w={700}>چه چیزی می‌خواهی بسازی؟</T>
          {[
            ["habit", "عادت", "تکرار با پیگیری و گزارش"],
            ["recurring", "کار تکرارشونده", "تکرار بدون آمار عادت"],
            ["task", "کار", "یک فعالیت برای یک روز"],
          ].map(([kind, label, hint]) => (
            <Pressable
              key={kind}
              style={{ padding: 16, backgroundColor: C.card, borderRadius: 16 }}
              onPress={() => {
                set({ kind });
                setStep(kind === "task" ? "details" : "category");
              }}
            >
              <T w={700}>{label}</T>
              <T size={12} color={C.muted}>
                {hint}
              </T>
            </Pressable>
          ))}
        </>
      )}
      {step === "category" && (
        <>
          <View style={{ alignItems: "center", paddingVertical: 12, gap: 4 }}><T w={900} size={20} color={C.brand} style={{ textAlign: "center" }}>دسته‌بندی فعالیت را انتخاب کن</T><T size={12} color={C.muted} style={{ textAlign: "center" }}>یا یک دسته تازه برای خودت بساز</T></View>
          <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 10 }}>
            {categories.map((c) => (
              <Pressable key={c.id} accessibilityRole="button" accessibilityState={{ selected: d.categoryId === c.id }}
                style={{ width: "48.5%", minHeight: 68, flexDirection: "row", alignItems: "center", gap: 10, padding: 10, borderRadius: 16, backgroundColor: C.card, borderWidth: 1, borderColor: d.categoryId === c.id ? c.color : C.line }}
                onPress={() => {
                  set({ categoryId: c.id });
                  setStep("evaluator");
                }}>
                <CategoryIcon category={c} /><T w={700} style={{ flex: 1 }} numberOfLines={2}>{c.name}</T>
              </Pressable>
            ))}
            <Pressable accessibilityRole="button" accessibilityLabel="ساخت دسته تازه" onPress={() => setCreatingCategory(true)} style={{ width: "48.5%", minHeight: 68, flexDirection: "row", alignItems: "center", gap: 10, padding: 10, borderRadius: 16, backgroundColor: C.card, borderWidth: 1, borderStyle: "dashed", borderColor: C.brand + "88" }}>
              <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: C.brand + "18", alignItems: "center", justifyContent: "center" }}><Plus size={24} color={C.brand} /></View><T w={700} color={C.brand} style={{ flex: 1 }}>ساخت دسته</T>
            </Pressable>
          </View>
          {creatingCategory && <CategoryCreateSheet onClose={() => setCreatingCategory(false)} onSave={(category) => {
            const created = onCreateCategory(category);
            set({ categoryId: created.id });
            setCreatingCategory(false);
            setStep("evaluator");
          }} />}
        </>
      )}
      {step === "evaluator" && (
        <>
          <T w={700}>پیشرفت را چگونه ثبت می‌کنی؟</T>
          <Row style={wrap}>
            {[
              ["yesno", "بله یا خیر"],
              ["checklist", "فهرست"],
              ["numeric", "عدد"],
              ["timer", "زمان"],
            ].map(([value, label]) => (
              <Chip
                key={value}
                label={label}
                on={d.evaluator === value}
                onPress={() => {
                  set(value === d.evaluator ? {} : { evaluator: value, goal: "", operator: "atLeast" });
                  setStep("details");
                }}
              />
            ))}
          </Row>
        </>
      )}
      {step === "details" && (
        <>
          <Field value={d.name} onChangeText={(name) => set({ name })} maxLength={40} placeholder="عنوان" />
          {initial.id && d.kind !== "task" && (
            <>
              <T w={700}>دسته‌بندی</T>
              <Row style={wrap}>
                {categories.map((c) => (
                  <Pressable key={c.id} accessibilityRole="button" accessibilityState={{ selected: d.categoryId === c.id }} onPress={() => set({ categoryId: c.id })} style={{ flexDirection: "row", alignItems: "center", gap: 8, padding: 10, borderRadius: 16, backgroundColor: c.color + "18", borderWidth: 1, borderColor: d.categoryId === c.id ? c.color : c.color + "55" }}><Badge icon={c.icon} color={c.color} /><T w={700} color={c.color}>{c.name}</T></Pressable>
                ))}
              </Row>
            </>
          )}
          {d.kind !== "task" && ["numeric", "timer"].includes(d.evaluator) && (
            <>
              <T w={700}>هدف</T>
              <Row style={wrap}>
                {[["atLeast", "حداقل"], ["lessThan", "کمتر از"], ...(d.evaluator === "numeric" ? [["exactly", "دقیقاً"]] : []), ["any", "هر مقدار"]].map(([value, label]) => (
                  <Chip key={value} label={label} on={d.operator === value} onPress={() => set({ operator: value })} />
                ))}
              </Row>
              <Field value={String(d.goal)} editable={d.operator !== "any"} keyboardType={d.evaluator === "numeric" ? "decimal-pad" : "default"} onChangeText={(goal) => set({ goal })} placeholder={d.evaluator === "timer" ? "دقیقه:ثانیه (mm:ss)" : "مقدار هدف"} style={d.operator === "any" ? { opacity: 0.45 } : undefined} />
              {d.evaluator === "numeric" && <Field value={d.unit} onChangeText={(unit) => set({ unit })} placeholder="واحد (اختیاری)" />}
            </>
          )}
          {d.kind !== "task" && d.evaluator === "checklist" && (
            <>
              <T w={700}>موارد فهرست</T>
              <T size={12} color={C.muted}>
                برای هر بار انجام، موارد را جداگانه علامت بزن. با تکمیل همه، فعالیت انجام شده است.
              </T>
              {d.items.map((entry, index) => (
                <Row key={index}>
                  <T style={{ flex: 1 }}>{entry}</T>
                  {!initial.id && <Chip label="حذف" onPress={() => set({ items: d.items.filter((_, i) => i !== index) })} />}
                </Row>
              ))}
              {!initial.id && (
                <>
                  <Field value={item} onChangeText={setItem} placeholder="مورد جدید" />
                  <Button
                    label="افزودن مورد"
                    onPress={() => {
                      if (item.trim()) {
                        set({ items: [...d.items, item.trim()] });
                        setItem("");
                      }
                    }}
                  />
                </>
              )}
            </>
          )}
          <Field value={d.description} onChangeText={(description) => set({ description })} maxLength={60} placeholder="توضیحات (اختیاری)" />
          {d.kind === "task" && (
            <>
              <T w={700}>تاریخ انجام (میلادی)</T>
              <Field value={d.startDate} onChangeText={(startDate) => set({ startDate })} placeholder="YYYY-MM-DD" autoCapitalize="none" />
            </>
          )}
        </>
      )}
      {step === "schedule" && (
        <>
          <T w={700}>چند وقت یک‌بار؟</T>
          <Row style={wrap}>
            {[
              ["daily", "هر روز"],
              ["weekly", "روزهای هفته"],
              ["monthly", "روزهای ماه"],
            ].map(([v, l]) => (
              <Chip key={v} label={l} on={s.type === v} onPress={() => set({ schedule: { type: v, days: [], occurrences: [] } })} />
            ))}
          </Row>
          {s.type !== "daily" && (
            <>
              <T color={C.muted} size={12}>
                بدون انتخاب، عادت هر روز تکرار می‌شود.
              </T>
              <Row style={wrap}>{s.type === "weekly" ? weekDays.map((x) => <Chip key={x.value} label={x.label} on={s.days.includes(x.value)} onPress={() => toggleDay(x.value)} />) : Array.from({ length: 31 }, (_, i) => <Chip key={i} label={fa(i + 1)} on={s.days.includes(i + 1)} onPress={() => toggleDay(i + 1)} />)}</Row>
            </>
          )}
          {s.type === "weekly" && s.days.length > 0 && (
            <>
              <T color={C.muted} size={12}>
                نوبت در ماه (اختیاری)
              </T>
              <Row style={wrap}>
                {["اول", "دوم", "سوم", "چهارم", "پنجم"].map((l, i) => (
                  <Chip key={l} label={l} on={!!s.occurrences?.includes(i + 1)} onPress={() => setS({ occurrences: flip(s.occurrences, i + 1) })} />
                ))}
              </Row>
            </>
          )}
          <Row>
            <Chip label="فعال" on={d.status !== "paused"} onPress={() => set({ status: "active" })} />
            <Chip label="متوقف" on={d.status === "paused"} onPress={() => set({ status: "paused" })} />
          </Row>
          <T w={700}>تاریخ شروع و پایان (میلادی)</T>
          <Field value={d.startDate} onChangeText={(startDate) => set({ startDate })} placeholder="شروع: YYYY-MM-DD" autoCapitalize="none" />
          <Field value={d.endDate || ""} onChangeText={(endDate) => set({ endDate })} placeholder="پایان: YYYY-MM-DD (اختیاری)" autoCapitalize="none" />
        </>
      )}
    </Sheet>
  );
}

export function ProgressForm({ activity, category, initial, onSave, onClose }) {
  const C = useTheme();
  const [value, setValue] = useState(initial ?? (activity.evaluator === "checklist" ? [] : ""));
  const accent = category?.color || C.brand;
  if (activity.evaluator === "numeric") {
    const adjust = (amount) => {
      const current = value === "" ? 0 : Number(value);
      if (Number.isFinite(current)) setValue(String(Math.max(0, Math.round((current + amount) * 1e10) / 1e10)));
    };
    const goal = Number(activity.goal);
    const amount = Number(value);
    const showGoal = activity.operator !== "any" && activity.goal != null && activity.goal !== "" && Number.isFinite(goal);
    const ratio = showGoal && goal > 0 && value !== "" && Number.isFinite(amount) ? Math.max(0, Math.min(1, amount / goal)) : 0;
    return <Modal transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, justifyContent: "center", padding: 24, backgroundColor: "#0d2f2a99" }}>
        <View accessibilityViewIsModal style={{ backgroundColor: C.card, borderRadius: 24, padding: 20, gap: 18 }}>
          <Row><Badge icon={category?.icon || "Sparkles"} color={accent} /><View style={{ flex: 1 }}><T w={700} size={18}>{activity.name}</T><T color={C.muted} size={12}>ثبت مقدار{activity.unit ? ` (${activity.unit})` : ""}</T></View></Row>
          <View style={{ flexDirection: "row", direction: "ltr", alignItems: "center", borderWidth: 1, borderColor: accent + "66", backgroundColor: accent + "0d", borderRadius: 16, overflow: "hidden" }}>
            <Pressable accessibilityRole="button" accessibilityLabel="کاهش مقدار" onPress={() => adjust(-1)} style={{ width: 60, height: 72, alignItems: "center", justifyContent: "center" }}><Minus color={accent} size={24} /></Pressable>
            <TextInput accessibilityLabel="مقدار انجام‌شده" value={String(value)} onChangeText={(text) => setValue(text.replace(/[۰-۹٠-٩]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".includes(digit) ? "۰۱۲۳۴۵۶۷۸۹".indexOf(digit) : "٠١٢٣٤٥٦٧٨٩".indexOf(digit))).replace(/[,٫]/g, "."))} keyboardType="decimal-pad" keyboardAppearance={C.isDark ? "dark" : "light"} selectionColor={accent} placeholder="0" placeholderTextColor={C.muted} style={{ flex: 1, height: 72, fontFamily: "Vazirmatn_700Bold", fontSize: 28, color: C.ink, textAlign: "center", borderLeftWidth: 1, borderRightWidth: 1, borderColor: accent + "33", padding: 0 }} />
            <Pressable accessibilityRole="button" accessibilityLabel="افزایش مقدار" onPress={() => adjust(1)} style={{ width: 60, height: 72, alignItems: "center", justifyContent: "center" }}><Plus color={accent} size={24} /></Pressable>
          </View>
          <View style={{ gap: 8, padding: 12, borderRadius: 14, backgroundColor: accent + "12" }}>
            <Row style={{ justifyContent: "space-between" }}><T size={12} color={C.muted}>{showGoal ? (activity.operator === "lessThan" ? "کمتر از هدف" : activity.operator === "exactly" ? "هدف دقیق" : "پیشرفت") : "مقدار ثبت‌شده"}{activity.unit ? ` · ${activity.unit}` : ""}</T><T w={700} size={16} style={{ writingDirection: "ltr", textAlign: "center" }}>{value === "" ? "—" : fa(value)}{showGoal ? ` / ${fa(activity.goal)}` : ""}</T></Row>
            {showGoal && <View style={{ height: 6, backgroundColor: accent + "33", borderRadius: 3, overflow: "hidden" }}><View style={{ height: 6, width: `${ratio * 100}%`, backgroundColor: accent }} /></View>}
          </View>
          <Row style={{ gap: 10 }}><Pressable accessibilityRole="button" onPress={onClose} style={{ flex: 1, borderRadius: 14, padding: 13, borderWidth: 1, borderColor: accent + "66" }}><T w={700} style={{ textAlign: "center" }}>انصراف</T></Pressable><Pressable accessibilityRole="button" onPress={() => onSave(value)} style={{ flex: 1, borderRadius: 14, padding: 13, backgroundColor: accent }}><T w={700} color={accentText(accent)} style={{ textAlign: "center" }}>ذخیره</T></Pressable></Row>
        </View>
      </KeyboardAvoidingView>
    </Modal>;
  }
  return (
    <Sheet accent={accent} title={`ثبت پیشرفت: ${activity.name}`} onClose={onClose} footer={<Button label="ذخیره" onPress={() => onSave(value)} />}>
      {activity.evaluator === "checklist" ? (
        <>
          {activity.items.map((entry, index) => (
            <Chip key={index} label={entry} on={value.includes(index)} onPress={() => setValue(flip(value, index))} />
          ))}
        </>
      ) : (
        <>
          <T color={C.muted}>{activity.evaluator === "timer" ? "زمان انجام‌شده را به صورت دقیقه:ثانیه وارد کن." : `مقدار انجام‌شده${activity.unit ? ` (${activity.unit})` : ""} را وارد کن.`}</T>
          <Field value={String(value)} onChangeText={setValue} keyboardType={activity.evaluator === "numeric" ? "decimal-pad" : "default"} placeholder={activity.evaluator === "timer" ? "mm:ss" : "مقدار"} />
        </>
      )}
    </Sheet>
  );
}

export function CategoryForm({ initial, onSave, onClose }) {
  const C = useTheme();
  const [d, setD] = useState(initial);
  const [q, setQ] = useState("");
  const [iconPickerOpen, setIconPickerOpen] = useState(false);
  const icons = Object.keys(iconKeywords).filter((n) => normalizeSearch(`${n} ${iconKeywords[n]}`).includes(normalizeSearch(q)));
  const valid = /^#[0-9a-f]{6}$/i.test(d.color);
  const palette = valid && !colors.some((color) => color.toLowerCase() === d.color.toLowerCase()) ? [d.color, ...colors] : colors;
  const closeIconPicker = () => {
    setIconPickerOpen(false);
    setQ("");
  };
  return (
    <Sheet title={initial.id ? "ویرایش دسته" : "دسته تازه"} onClose={onClose} footer={<><Button label="ذخیره" onPress={() => (d.name.trim() && valid ? onSave({ ...d, name: d.name.trim() }) : Alert.alert("نام و رنگ معتبر وارد کن"))} /><Button label="بازگشت" onPress={onClose} /></>}>
      <View style={{ gap: 8 }}>
        <T w={700}>نام دسته</T>
        <Field value={d.name} maxLength={30} placeholder="مثلاً سلامتی" onChangeText={(name) => setD({ ...d, name })} />
      </View>
      <View style={{ gap: 8 }}>
        <T w={700}>آیکون دسته</T>
        <Pressable accessibilityRole="button" accessibilityLabel="انتخاب آیکون دسته" onPress={() => setIconPickerOpen(true)} style={{ backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 18, padding: 14 }}>
          <Row>
            <Badge icon={d.icon} color={valid ? d.color : C.muted} />
            <View style={{ flex: 1 }}>
              <T w={700}>انتخاب آیکون</T>
              <T size={12} color={C.muted}>
                برای تغییر آیکون لمس کن
              </T>
            </View>
            <ChevronLeft size={20} color={C.muted} />
          </Row>
        </Pressable>
      </View>
      <View style={{ gap: 8 }}>
        <T w={700}>رنگ دسته</T>
        <T size={12} color={C.muted}>
          یک رنگ برای دسته انتخاب کن
        </T>
        <Row style={{ ...wrap, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 18, padding: 14 }}>
          {palette.map((c) => (
            <Pressable key={c} accessibilityRole="radio" accessibilityLabel={`رنگ ${c}`} accessibilityState={{ checked: d.color.toLowerCase() === c.toLowerCase() }} onPress={() => setD({ ...d, color: c })} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c, alignItems: "center", justifyContent: "center" }}>
              {d.color.toLowerCase() === c.toLowerCase() && <Check size={22} color="#fff" strokeWidth={3} />}
            </Pressable>
          ))}
        </Row>
      </View>
      <Modal visible={iconPickerOpen} transparent animationType="fade" onRequestClose={closeIconPicker}>
        <KeyboardAvoidingView behavior="padding" style={{ flex: 1, justifyContent: "center", padding: 20, backgroundColor: "#0d2f2a99" }}>
          <View accessibilityViewIsModal style={{ backgroundColor: C.bg, borderRadius: 24, padding: 18, maxHeight: "80%", gap: 14 }}>
            <Row style={{ justifyContent: "space-between" }}>
              <T w={900} size={18}>
                انتخاب آیکون
              </T>
              <Pressable accessibilityRole="button" accessibilityLabel="بستن" hitSlop={12} onPress={closeIconPicker}>
                <X color={C.ink} />
              </Pressable>
            </Row>
            <Field value={q} onChangeText={setQ} placeholder="جست‌وجوی آیکون" />
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ ...wrap, flexDirection: "row", paddingBottom: 4 }}>
              {icons.map((n) => {
                const I = iconFor(n);
                return (
                  <Pressable
                    key={n}
                    accessibilityRole="radio"
                    accessibilityLabel={iconKeywords[n]}
                    accessibilityState={{ checked: d.icon === n }}
                    onPress={() => {
                      setD({ ...d, icon: n });
                      closeIconPicker();
                    }}
                    style={{ width: 48, height: 48, alignItems: "center", justifyContent: "center", borderRadius: 14, backgroundColor: d.icon === n ? C.leaf : C.card, borderWidth: 1, borderColor: d.icon === n ? C.brand : C.line }}
                  >
                    <I size={22} color={C.ink} />
                  </Pressable>
                );
              })}
              {!icons.length && <T color={C.muted}>آیکونی پیدا نشد.</T>}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </Sheet>
  );
}
