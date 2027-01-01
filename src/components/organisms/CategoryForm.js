import React, { useState } from "react";
import { Alert, KeyboardAvoidingView, Modal, ScrollView, View } from "react-native";
import { Pressable } from "react-native";
import { Check, ChevronLeft, X } from "lucide-react-native";
import { iconKeywords, normalizeSearch } from "../../iconKeywords";
import { Button, Field, Row, T } from "@/atoms";
import { Badge } from "@/molecules";
import { Sheet } from "./Sheet";
import { iconFor } from "../../utils/ui";
import { useTheme } from "../../theme/ThemeContext";

const wrap = { flexWrap: "wrap", gap: 8 };
const colors = ["#e56b73", "#ef8d61", "#d7a24b", "#69a475", "#04705f", "#4fa99b", "#7189d4", "#b07cc6", "#d478a1", "#6b7f8c"];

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
