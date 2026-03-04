import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Pressable,
  Platform,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { isLiquidGlassAvailable } from "expo-glass-effect";
import { useAuth } from "@/contexts/AuthContext";
import { students } from "@/data/students";
import Colors from "@/constants/colors";

const C = Colors.light;

type AttendanceStatus = "present" | "absent" | "late";

interface DayRecord {
  [studentId: string]: AttendanceStatus;
}

interface AttendanceStore {
  [date: string]: DayRecord;
}

const STORAGE_KEY = "@attendance_records";

function formatDate(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function displayDate(dateStr: string) {
  const [y, m, day] = dateStr.split("-").map(Number);
  const d = new Date(y, m - 1, day);
  return d.toLocaleDateString("en-PH", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

type ViewMode = "mark" | "summary";

const STATUS_CONFIG: Record<AttendanceStatus, { label: string; color: string; icon: string }> = {
  present: { label: "Present", color: C.present, icon: "checkmark-circle" },
  late: { label: "Late", color: C.late, icon: "time" },
  absent: { label: "Absent", color: C.absent, icon: "close-circle" },
};

function StudentAttendanceRow({
  student,
  status,
  onPress,
}: {
  student: (typeof students)[0];
  status: AttendanceStatus;
  onPress: (s: AttendanceStatus) => void;
}) {
  const initials = student.name.split(",")[0].trim().substring(0, 2).toUpperCase();
  const avatarBg = student.gender === "male" ? "#DBEAFE" : "#FCE7F3";
  const avatarFg = student.gender === "male" ? C.male : C.female;
  const cfg = STATUS_CONFIG[status];

  const cycleStatus = () => {
    const order: AttendanceStatus[] = ["present", "late", "absent"];
    const next = order[(order.indexOf(status) + 1) % order.length];
    onPress(next);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return (
    <Pressable
      onPress={cycleStatus}
      style={({ pressed }) => [styles.attRow, { opacity: pressed ? 0.85 : 1 }]}
    >
      <View style={[styles.attAvatar, { backgroundColor: avatarBg }]}>
        <Text style={[styles.attAvatarText, { color: avatarFg }]}>{initials}</Text>
      </View>
      <View style={styles.attInfo}>
        <Text style={styles.attLastName} numberOfLines={1}>
          {student.name.split(",")[0].trim()}
        </Text>
        <Text style={styles.attId}>{student.studentId}</Text>
      </View>
      <View style={[styles.statusChip, { backgroundColor: cfg.color + "22" }]}>
        <Ionicons name={cfg.icon as any} size={16} color={cfg.color} />
        <Text style={[styles.statusChipText, { color: cfg.color }]}>{cfg.label}</Text>
      </View>
    </Pressable>
  );
}

function SummaryRow({
  student,
  records,
}: {
  student: (typeof students)[0];
  records: AttendanceStore;
}) {
  const dates = Object.keys(records);
  let present = 0, late = 0, absent = 0;
  for (const d of dates) {
    const s = records[d]?.[student.studentId];
    if (s === "present") present++;
    else if (s === "late") late++;
    else if (s === "absent") absent++;
  }
  const initials = student.name.split(",")[0].trim().substring(0, 2).toUpperCase();
  const avatarBg = student.gender === "male" ? "#DBEAFE" : "#FCE7F3";
  const avatarFg = student.gender === "male" ? C.male : C.female;

  return (
    <View style={styles.summaryRow}>
      <View style={[styles.attAvatar, { backgroundColor: avatarBg }]}>
        <Text style={[styles.attAvatarText, { color: avatarFg }]}>{initials}</Text>
      </View>
      <View style={styles.attInfo}>
        <Text style={styles.attLastName} numberOfLines={1}>
          {student.name.split(",")[0].trim()}
        </Text>
        <Text style={styles.attId}>{student.studentId}</Text>
      </View>
      <View style={styles.summaryStats}>
        <Text style={[styles.summaryNum, { color: C.present }]}>{present}</Text>
        <Text style={[styles.summaryNum, { color: C.late }]}>{late}</Text>
        <Text style={[styles.summaryNum, { color: C.absent }]}>{absent}</Text>
      </View>
    </View>
  );
}

export default function AttendanceScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const isTeacher = user?.role === "teacher";
  const isNativeTabs = isLiquidGlassAvailable();

  const [records, setRecords] = useState<AttendanceStore>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("mark");
  const [selectedDate, setSelectedDate] = useState(formatDate(new Date()));
  const [dayRecord, setDayRecord] = useState<DayRecord>({});

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const saveBarBottomPad = isNativeTabs
    ? insets.bottom + 16
    : Platform.select({
        ios: insets.bottom + 65,
        android: 72,
        web: 100,
        default: insets.bottom + 65,
      }) ?? insets.bottom + 65;

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((val) => {
      if (val) {
        const parsed: AttendanceStore = JSON.parse(val);
        setRecords(parsed);
        const initial: DayRecord = {};
        students.forEach((s) => {
          initial[s.studentId] = parsed[selectedDate]?.[s.studentId] ?? "present";
        });
        setDayRecord(initial);
      } else {
        const initial: DayRecord = {};
        students.forEach((s) => { initial[s.studentId] = "present"; });
        setDayRecord(initial);
      }
      setLoading(false);
    });
  }, []);

  const changeDate = useCallback(
    (delta: number) => {
      const [y, m, d] = selectedDate.split("-").map(Number);
      const current = new Date(y, m - 1, d);
      current.setDate(current.getDate() + delta);
      const next = formatDate(current);
      setSelectedDate(next);
      const initial: DayRecord = {};
      students.forEach((s) => {
        initial[s.studentId] = records[next]?.[s.studentId] ?? "present";
      });
      setDayRecord(initial);
    },
    [selectedDate, records]
  );

  const setStatus = useCallback((studentId: string, status: AttendanceStatus) => {
    setDayRecord((prev) => ({ ...prev, [studentId]: status }));
  }, []);

  const saveAttendance = async () => {
    setSaving(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const updated = { ...records, [selectedDate]: dayRecord };
    setRecords(updated);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setSaving(false);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert("Saved", `Attendance for ${displayDate(selectedDate)} has been saved.`);
  };

  const counts = {
    present: Object.values(dayRecord).filter((s) => s === "present").length,
    late: Object.values(dayRecord).filter((s) => s === "late").length,
    absent: Object.values(dayRecord).filter((s) => s === "absent").length,
  };

  const totalDays = Object.keys(records).length;

  if (loading) {
    return (
      <View style={[styles.root, { justifyContent: "center", alignItems: "center", paddingTop: topPad }]}>
        <ActivityIndicator color={C.primary} />
      </View>
    );
  }

  const showMarkMode = isTeacher && viewMode === "mark";

  return (
    <View style={[styles.root, { paddingTop: topPad }]}>
      <View style={styles.topBar}>
        <View>
          <Text style={styles.topTitle}>Attendance</Text>
          <Text style={styles.topSub}>
            {totalDays} day{totalDays !== 1 ? "s" : ""} recorded
          </Text>
        </View>
        {isTeacher && (
          <View style={styles.modeToggle}>
            <Pressable
              style={[styles.modeBtn, viewMode === "mark" && styles.modeBtnActive]}
              onPress={() => setViewMode("mark")}
            >
              <Text style={[styles.modeBtnText, viewMode === "mark" && styles.modeBtnTextActive]}>
                Mark
              </Text>
            </Pressable>
            <Pressable
              style={[styles.modeBtn, viewMode === "summary" && styles.modeBtnActive]}
              onPress={() => setViewMode("summary")}
            >
              <Text style={[styles.modeBtnText, viewMode === "summary" && styles.modeBtnTextActive]}>
                Summary
              </Text>
            </Pressable>
          </View>
        )}
      </View>

      {showMarkMode && (
        <>
          <View style={styles.datePicker}>
            <Pressable style={styles.dateArrow} onPress={() => changeDate(-1)}>
              <Ionicons name="chevron-back" size={20} color={C.primary} />
            </Pressable>
            <View style={styles.dateCenter}>
              <Text style={styles.dateText}>{displayDate(selectedDate)}</Text>
            </View>
            <Pressable style={styles.dateArrow} onPress={() => changeDate(1)}>
              <Ionicons name="chevron-forward" size={20} color={C.primary} />
            </Pressable>
          </View>

          <View style={styles.countRow}>
            {(["present", "late", "absent"] as AttendanceStatus[]).map((s) => (
              <View
                key={s}
                style={[styles.countChip, { backgroundColor: STATUS_CONFIG[s].color + "18" }]}
              >
                <Text style={[styles.countNum, { color: STATUS_CONFIG[s].color }]}>
                  {counts[s]}
                </Text>
                <Text style={[styles.countLabel, { color: STATUS_CONFIG[s].color }]}>
                  {STATUS_CONFIG[s].label}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.tapHint}>
            <Ionicons name="information-circle-outline" size={14} color="#9AA3B2" />
            <Text style={styles.tapHintText}>Tap a student to cycle: Present → Late → Absent</Text>
          </View>
        </>
      )}

      {viewMode === "summary" && isTeacher && (
        <View style={styles.summaryHeader}>
          <View style={{ width: 40 }} />
          <View style={styles.attInfo} />
          <View style={styles.summaryStats}>
            <Text style={[styles.summaryHeaderLabel, { color: C.present }]}>P</Text>
            <Text style={[styles.summaryHeaderLabel, { color: C.late }]}>L</Text>
            <Text style={[styles.summaryHeaderLabel, { color: C.absent }]}>A</Text>
          </View>
        </View>
      )}

      <FlatList
        data={students}
        keyExtractor={(s) => s.studentId}
        style={{ flex: 1 }}
        renderItem={({ item }) =>
          viewMode === "summary" && isTeacher ? (
            <SummaryRow student={item} records={records} />
          ) : isTeacher ? (
            <StudentAttendanceRow
              student={item}
              status={dayRecord[item.studentId] ?? "present"}
              onPress={(status) => setStatus(item.studentId, status)}
            />
          ) : (
            <SummaryRow student={item} records={records} />
          )
        }
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        scrollEnabled
      />

      {showMarkMode && (
        <View style={[styles.saveBar, { paddingBottom: saveBarBottomPad }]}>
          <Pressable
            style={({ pressed }) => [styles.saveBtn, { opacity: pressed ? 0.88 : 1 }]}
            onPress={saveAttendance}
            disabled={saving}
          >
            <LinearGradient
              colors={[C.primary, "#0050D0"]}
              style={styles.saveBtnGrad}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              {saving ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons name="save-outline" size={20} color="#fff" />
                  <Text style={styles.saveBtnText}>Save Attendance</Text>
                </>
              )}
            </LinearGradient>
          </Pressable>
        </View>
      )}

      {!isTeacher && (
        <View style={[styles.studentView, { paddingBottom: saveBarBottomPad }]}>
          <View style={styles.studentViewCard}>
            <Ionicons name="eye-outline" size={16} color={C.primary} />
            <Text style={styles.studentViewText}>
              Read-only view. Only your teacher can mark attendance.
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F4F6FB" },
  topBar: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  topTitle: { fontSize: 26, fontFamily: "Inter_700Bold", color: "#1A1A2E" },
  topSub: { fontSize: 13, fontFamily: "Inter_400Regular", color: "#5A6070", marginTop: 2 },
  modeToggle: {
    flexDirection: "row",
    backgroundColor: "#E0E6F0",
    borderRadius: 10,
    padding: 3,
    gap: 2,
  },
  modeBtn: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8 },
  modeBtnActive: { backgroundColor: "#fff" },
  modeBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#5A6070" },
  modeBtnTextActive: { color: C.primary },
  datePicker: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 10,
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#E0E6F0",
    overflow: "hidden",
  },
  dateArrow: { paddingHorizontal: 14, paddingVertical: 12 },
  dateCenter: { flex: 1, alignItems: "center" },
  dateText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: "#1A1A2E",
    textAlign: "center",
  },
  countRow: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  countChip: {
    flex: 1,
    alignItems: "center",
    borderRadius: 12,
    paddingVertical: 10,
  },
  countNum: { fontSize: 20, fontFamily: "Inter_700Bold" },
  countLabel: { fontSize: 11, fontFamily: "Inter_500Medium", marginTop: 2 },
  tapHint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  tapHintText: { fontSize: 12, fontFamily: "Inter_400Regular", color: "#9AA3B2" },
  summaryHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 8,
    gap: 12,
  },
  summaryHeaderLabel: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
    width: 28,
    textAlign: "center",
  },
  list: { paddingHorizontal: 16, gap: 8, paddingBottom: 12 },
  attRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 12,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  attAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  attAvatarText: { fontSize: 14, fontFamily: "Inter_700Bold" },
  attInfo: { flex: 1 },
  attLastName: { fontSize: 13, fontFamily: "Inter_700Bold", color: "#1A1A2E" },
  attId: { fontSize: 11, fontFamily: "Inter_400Regular", color: "#9AA3B2", marginTop: 2 },
  statusChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  statusChipText: { fontSize: 12, fontFamily: "Inter_700Bold" },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 12,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  summaryStats: { flexDirection: "row", gap: 4 },
  summaryNum: { fontSize: 14, fontFamily: "Inter_700Bold", width: 28, textAlign: "center" },
  saveBar: {
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: "#F4F6FB",
    borderTopWidth: 1,
    borderTopColor: "#E0E6F0",
  },
  saveBtn: { borderRadius: 14, overflow: "hidden" },
  saveBtnGrad: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
  },
  saveBtnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" },
  studentView: {
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: "#F4F6FB",
    borderTopWidth: 1,
    borderTopColor: "#E0E6F0",
  },
  studentViewCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#EEF2FF",
    borderRadius: 12,
    padding: 12,
  },
  studentViewText: {
    flex: 1,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: C.primary,
    lineHeight: 18,
  },
});
