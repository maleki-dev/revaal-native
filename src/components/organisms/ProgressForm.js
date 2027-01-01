import React, { useState } from "react";
import { KeyboardAvoidingView, Modal, TextInput, View } from "react-native";
import { Pressable } from "react-native";
import { Minus, Plus } from "lucide-react-native";
import { Button, Field, Row, T } from "@/atoms";
import { Badge, Chip } from "@/molecules";
import { Sheet } from "./Sheet";
import { accentText, fa } from "../../utils/ui";
import { useTheme } from "../../theme/ThemeContext";

const flip = (list = [], v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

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

