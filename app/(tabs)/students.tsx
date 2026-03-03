import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TextInput,
  Pressable,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { students, Student } from "@/data/students";
import Colors from "@/constants/colors";

const C = Colors.light;

type Filter = "all" | "male" | "female";

function getInitials(name: string) {
  const last = name.split(",")[0]?.trim() ?? "";
  return last.substring(0, 2).toUpperCase();
}

function AvatarCircle({ student }: { student: Student }) {
  const bg = student.gender === "male" ? "#DBEAFE" : "#FCE7F3";
  const fg = student.gender === "male" ? C.male : C.female;
  return (
    <View style={[styles.avatar, { backgroundColor: bg }]}>
      <Text style={[styles.avatarText, { color: fg }]}>{getInitials(student.name)}</Text>
    </View>
  );
}

function StudentCard({ student }: { student: Student }) {
  const [name, ...rest] = student.name.split(",");
  const givenName = rest.join(",").trim();
  return (
    <View style={styles.studentCard}>
      <AvatarCircle student={student} />
      <View style={styles.studentInfo}>
        <Text style={styles.studentLastName} numberOfLines={1}>
          {name.trim()}
        </Text>
        <Text style={styles.studentGivenName} numberOfLines={1}>
          {givenName}
        </Text>
      </View>
      <View style={styles.studentRight}>
        <Text style={styles.studentId}>{student.studentId}</Text>
        <View
          style={[
            styles.genderTag,
            {
              backgroundColor: student.gender === "male" ? "#DBEAFE" : "#FCE7F3",
            },
          ]}
        >
          <Ionicons
            name={student.gender === "male" ? "male" : "female"}
            size={10}
            color={student.gender === "male" ? C.male : C.female}
          />
          <Text
            style={[
              styles.genderTagText,
              { color: student.gender === "male" ? C.male : C.female },
            ]}
          >
            {student.gender === "male" ? "M" : "F"}
          </Text>
        </View>
      </View>
    </View>
  );
}

function SectionHeader({ title, count }: { title: string; count: number }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionHeaderText}>{title}</Text>
      <View style={styles.sectionBadge}>
        <Text style={styles.sectionBadgeText}>{count}</Text>
      </View>
    </View>
  );
}

export default function StudentsScreen() {
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return students.filter((s) => {
      const matchSearch =
        s.name.toLowerCase().includes(q) || s.studentId.toLowerCase().includes(q);
      const matchFilter =
        filter === "all" || s.gender === filter;
      return matchSearch && matchFilter;
    });
  }, [search, filter]);

  const male = filtered.filter((s) => s.gender === "male");
  const female = filtered.filter((s) => s.gender === "female");

  type ListItem =
    | { type: "header"; title: string; count: number; id: string }
    | { type: "student"; data: Student };

  const listData: ListItem[] = useMemo(() => {
    const items: ListItem[] = [];
    if (filter !== "female" && male.length > 0) {
      items.push({ type: "header", title: "Male Students", count: male.length, id: "h-male" });
      male.forEach((s) => items.push({ type: "student", data: s }));
    }
    if (filter !== "male" && female.length > 0) {
      items.push({ type: "header", title: "Female Students", count: female.length, id: "h-female" });
      female.forEach((s) => items.push({ type: "student", data: s }));
    }
    return items;
  }, [male, female, filter]);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.root, { paddingTop: topPad }]}>
      <View style={styles.topBar}>
        <View>
          <Text style={styles.topTitle}>Students</Text>
          <Text style={styles.topSub}>12-Nickel · {students.length} students</Text>
        </View>
      </View>

      <View style={styles.searchRow}>
        <View style={styles.searchWrap}>
          <Ionicons name="search-outline" size={18} color={C.textSecondary} style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search name or ID..."
            placeholderTextColor={C.tabIconDefault}
            value={search}
            onChangeText={setSearch}
            clearButtonMode="while-editing"
          />
          {search.length > 0 && Platform.OS !== "ios" && (
            <Pressable onPress={() => setSearch("")}>
              <Ionicons name="close-circle" size={18} color={C.textSecondary} />
            </Pressable>
          )}
        </View>
      </View>

      <View style={styles.filterRow}>
        {(["all", "male", "female"] as Filter[]).map((f) => (
          <Pressable
            key={f}
            style={[styles.filterBtn, filter === f && styles.filterBtnActive]}
            onPress={() => setFilter(f)}
          >
            {f !== "all" && (
              <Ionicons
                name={f === "male" ? "male" : "female"}
                size={12}
                color={filter === f ? "#fff" : C.textSecondary}
              />
            )}
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </Pressable>
        ))}
        <View style={styles.filterCount}>
          <Text style={styles.filterCountText}>{filtered.length} found</Text>
        </View>
      </View>

      <FlatList
        data={listData}
        keyExtractor={(item, i) =>
          item.type === "header" ? item.id : item.data.studentId
        }
        renderItem={({ item }) =>
          item.type === "header" ? (
            <SectionHeader title={item.title} count={item.count} />
          ) : (
            <StudentCard student={item.data} />
          )
        }
        contentContainerStyle={[
          styles.list,
          { paddingBottom: Platform.OS === "web" ? 34 + 84 : 100 },
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={48} color={C.border} />
            <Text style={styles.emptyTitle}>No students found</Text>
            <Text style={styles.emptyText}>Try a different search or filter.</Text>
          </View>
        }
        scrollEnabled
      />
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
  topTitle: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    color: "#1A1A2E",
  },
  topSub: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "#5A6070",
    marginTop: 2,
  },
  searchRow: { paddingHorizontal: 16, marginBottom: 10 },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 14,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    borderColor: "#E0E6F0",
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: "#1A1A2E",
  },
  filterRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 12,
    alignItems: "center",
  },
  filterBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "#fff",
    borderWidth: 1.5,
    borderColor: "#E0E6F0",
  },
  filterBtnActive: {
    backgroundColor: C.primary,
    borderColor: C.primary,
  },
  filterText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: "#5A6070",
  },
  filterTextActive: {
    color: "#fff",
  },
  filterCount: { marginLeft: "auto" },
  filterCountText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "#9AA3B2",
  },
  list: { paddingHorizontal: 16, gap: 8 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 8,
    paddingTop: 12,
  },
  sectionHeaderText: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
    color: "#5A6070",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  sectionBadge: {
    backgroundColor: "#E0E6F0",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  sectionBadgeText: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
    color: "#5A6070",
  },
  studentCard: {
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
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  studentInfo: { flex: 1 },
  studentLastName: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: "#1A1A2E",
  },
  studentGivenName: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "#5A6070",
    marginTop: 2,
  },
  studentRight: { alignItems: "flex-end", gap: 4 },
  studentId: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
    color: C.primary,
  },
  genderTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  genderTagText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
  },
  emptyState: {
    alignItems: "center",
    gap: 8,
    paddingTop: 60,
  },
  emptyTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: "#9AA3B2",
  },
  emptyText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "#9AA3B2",
  },
});
