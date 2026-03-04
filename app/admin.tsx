import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  FlatList,
  StyleSheet,
  Pressable,
  Platform,
  TextInput,
  ActivityIndicator,
  Modal,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useAuth, StoredUser, TEACHER_ADMIN_CODE, ADMIN_PASSWORD } from "@/contexts/AuthContext";
import { students } from "@/data/students";
import Colors from "@/constants/colors";

const ADMIN_COLOR = "#1E293B";
const ADMIN_ACCENT = "#F59E0B";
const C = Colors.light;

type AdminTab = "users" | "attendance" | "stats" | "settings";

function StatCard({ icon, label, value, color }: { icon: string; label: string; value: string | number; color: string }) {
  return (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <View style={[styles.statIcon, { backgroundColor: color + "22" }]}>
        <Ionicons name={icon as any} size={20} color={color} />
      </View>
      <View>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statLabel}>{label}</Text>
      </View>
    </View>
  );
}

function UserRow({
  u,
  onDelete,
  onReset,
}: {
  u: StoredUser;
  onDelete: () => void;
  onReset: () => void;
}) {
  const roleColor = u.role === "teacher" ? C.primary : u.role === "admin" ? ADMIN_ACCENT : C.present;
  const roleLabel = u.role === "teacher" ? "Teacher" : u.role === "admin" ? "Admin" : "Student";
  const isAdmin = u.username === "admin" || u.role === "admin";

  return (
    <View style={styles.userRow}>
      <View style={[styles.userAvatar, { backgroundColor: roleColor + "22" }]}>
        <Ionicons
          name={u.role === "teacher" ? "person-circle-outline" : u.role === "admin" ? "shield-outline" : "school-outline"}
          size={20}
          color={roleColor}
        />
      </View>
      <View style={styles.userInfo}>
        <Text style={styles.userName} numberOfLines={1}>{u.name}</Text>
        <Text style={styles.userUsername}>@{u.username}{u.studentId ? ` · ${u.studentId}` : ""}</Text>
      </View>
      <View style={styles.userRight}>
        <View style={[styles.roleBadge, { backgroundColor: roleColor + "18" }]}>
          <Text style={[styles.roleBadgeText, { color: roleColor }]}>{roleLabel}</Text>
        </View>
        {!isAdmin && (
          <View style={styles.userActions}>
            <Pressable style={styles.resetBtn} onPress={onReset}>
              <Ionicons name="key-outline" size={16} color={C.primary} />
            </Pressable>
            <Pressable style={styles.deleteBtn} onPress={onDelete}>
              <Ionicons name="trash-outline" size={16} color="#DC2626" />
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

export default function AdminScreen() {
  const insets = useSafeAreaInsets();
  const { user, logout, getAllUsers, deleteUser, resetUserPassword, getAttendanceRecords, clearAttendanceRecords } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>("users");
  const [users, setUsers] = useState<StoredUser[]>([]);
  const [attendance, setAttendance] = useState<Record<string, Record<string, string>>>({});
  const [loading, setLoading] = useState(true);
  const [resetModal, setResetModal] = useState<{ visible: boolean; username: string; name: string }>({ visible: false, username: "", name: "" });
  const [newPassword, setNewPassword] = useState("");
  const [resetError, setResetError] = useState("");
  const [filterRole, setFilterRole] = useState<"all" | "teacher" | "student">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [confirmModal, setConfirmModal] = useState<{ visible: boolean; title: string; message: string; onConfirm: () => void; destructive?: boolean }>({ visible: false, title: "", message: "", onConfirm: () => {}, destructive: false });
  const [logoutModal, setLogoutModal] = useState(false);
  const [successModal, setSuccessModal] = useState<{ visible: boolean; message: string }>({ visible: false, message: "" });

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const loadData = useCallback(async () => {
    setLoading(true);
    const [u, a] = await Promise.all([getAllUsers(), getAttendanceRecords()]);
    setUsers(u);
    setAttendance(a);
    setLoading(false);
  }, []);

  useEffect(() => { loadData(); }, []);

  const showConfirm = (title: string, message: string, onConfirm: () => void, destructive = false) => {
    setConfirmModal({ visible: true, title, message, onConfirm, destructive });
  };

  const handleDelete = (u: StoredUser) => {
    showConfirm(
      "Delete Account",
      `Delete the account for "${u.name}"? This cannot be undone.`,
      async () => {
        setConfirmModal((m) => ({ ...m, visible: false }));
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        const result = await deleteUser(u.username);
        if (result.success) { await loadData(); }
      },
      true
    );
  };

  const handleReset = (u: StoredUser) => {
    setResetModal({ visible: true, username: u.username, name: u.name });
    setNewPassword("");
    setResetError("");
  };

  const submitReset = async () => {
    if (newPassword.trim().length < 4) { setResetError("Password must be at least 4 characters."); return; }
    const result = await resetUserPassword(resetModal.username, newPassword);
    if (result.success) {
      setResetModal({ visible: false, username: "", name: "" });
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setSuccessModal({ visible: true, message: "Password has been reset successfully." });
    } else {
      setResetError(result.error ?? "Failed to reset password.");
    }
  };

  const handleClearAttendance = () => {
    showConfirm(
      "Clear All Attendance",
      "Permanently delete ALL attendance records? This cannot be undone.",
      async () => {
        setConfirmModal((m) => ({ ...m, visible: false }));
        await clearAttendanceRecords();
        await loadData();
        setSuccessModal({ visible: true, message: "All attendance records have been deleted." });
      },
      true
    );
  };

  const filteredUsers = users.filter((u) => {
    const roleMatch = filterRole === "all" || u.role === filterRole;
    const q = searchQuery.toLowerCase();
    const nameMatch = u.name.toLowerCase().includes(q) || u.username.toLowerCase().includes(q) || (u.studentId?.toLowerCase().includes(q) ?? false);
    return roleMatch && nameMatch;
  });

  const teacherCount = users.filter((u) => u.role === "teacher").length;
  const studentCount = users.filter((u) => u.role === "student").length;
  const attendanceDays = Object.keys(attendance).length;
  const registeredStudents = students.filter((s) => users.some((u) => u.studentId === s.studentId)).length;
  const unregisteredStudents = students.length - registeredStudents;

  const attendanceDates = Object.keys(attendance).sort().reverse();

  const TABS: { key: AdminTab; icon: string; label: string }[] = [
    { key: "users", icon: "people-outline", label: "Users" },
    { key: "attendance", icon: "checkmark-done-outline", label: "Attendance" },
    { key: "stats", icon: "bar-chart-outline", label: "Stats" },
    { key: "settings", icon: "settings-outline", label: "Settings" },
  ];

  return (
    <View style={[styles.root, { paddingTop: topPad }]}>
      <LinearGradient colors={[ADMIN_COLOR, "#0F172A"]} style={styles.adminHeader}>
        <View style={styles.adminHeaderRow}>
          <View style={styles.adminHeaderLeft}>
            <MaterialCommunityIcons name="shield-crown" size={22} color={ADMIN_ACCENT} />
            <View>
              <Text style={styles.adminTitle}>Admin Panel</Text>
              <Text style={styles.adminSub}>System Administrator</Text>
            </View>
          </View>
          <Pressable
            style={({ pressed }) => [styles.logoutBtn, { opacity: pressed ? 0.8 : 1 }]}
            onPress={() => setLogoutModal(true)}
            testID="admin-logout-btn"
          >
            <Ionicons name="log-out-outline" size={20} color="rgba(255,255,255,0.7)" />
          </Pressable>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabScrollView} contentContainerStyle={styles.tabRow}>
          {TABS.map((t) => (
            <Pressable
              key={t.key}
              style={[styles.adminTab, activeTab === t.key && styles.adminTabActive]}
              onPress={() => setActiveTab(t.key)}
            >
              <Ionicons name={t.icon as any} size={16} color={activeTab === t.key ? ADMIN_COLOR : "rgba(255,255,255,0.65)"} />
              <Text style={[styles.adminTabText, activeTab === t.key && styles.adminTabTextActive]}>{t.label}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </LinearGradient>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={ADMIN_ACCENT} size="large" />
          <Text style={styles.loadingText}>Loading admin data...</Text>
        </View>
      ) : (
        <>
          {activeTab === "users" && (
            <View style={{ flex: 1 }}>
              <View style={styles.searchBar}>
                <Ionicons name="search-outline" size={18} color="#64748B" />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search users..."
                  placeholderTextColor="#94A3B8"
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
                <View style={styles.filterPills}>
                  {(["all", "teacher", "student"] as const).map((r) => (
                    <Pressable
                      key={r}
                      style={[styles.pill, filterRole === r && styles.pillActive]}
                      onPress={() => setFilterRole(r)}
                    >
                      <Text style={[styles.pillText, filterRole === r && styles.pillTextActive]}>
                        {r.charAt(0).toUpperCase() + r.slice(1)}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
              <Text style={styles.listCount}>{filteredUsers.length} account{filteredUsers.length !== 1 ? "s" : ""}</Text>
              <FlatList
                data={filteredUsers}
                keyExtractor={(u) => u.username}
                renderItem={({ item }) => (
                  <UserRow u={item} onDelete={() => handleDelete(item)} onReset={() => handleReset(item)} />
                )}
                contentContainerStyle={[styles.listContent, { paddingBottom: Platform.OS === "web" ? 100 : 80 }]}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                  <View style={styles.emptyState}>
                    <Ionicons name="people-outline" size={40} color="#CBD5E1" />
                    <Text style={styles.emptyText}>No users found</Text>
                  </View>
                }
              />
            </View>
          )}

          {activeTab === "attendance" && (
            <ScrollView contentContainerStyle={[styles.scrollContent, { paddingBottom: Platform.OS === "web" ? 100 : 80 }]} showsVerticalScrollIndicator={false}>
              <View style={styles.sectionBlock}>
                <Text style={styles.sectionTitle}>Attendance Records</Text>
                <Text style={styles.sectionSub}>{attendanceDays} day{attendanceDays !== 1 ? "s" : ""} recorded</Text>
              </View>
              {attendanceDates.length === 0 ? (
                <View style={styles.emptyState}>
                  <Ionicons name="calendar-outline" size={40} color="#CBD5E1" />
                  <Text style={styles.emptyText}>No attendance records yet</Text>
                </View>
              ) : (
                attendanceDates.map((date) => {
                  const day = attendance[date];
                  const present = Object.values(day).filter((s) => s === "present").length;
                  const late = Object.values(day).filter((s) => s === "late").length;
                  const absent = Object.values(day).filter((s) => s === "absent").length;
                  const total = Object.values(day).length;
                  const [y, m, d] = date.split("-").map(Number);
                  const dateObj = new Date(y, m - 1, d);
                  const dateLabel = dateObj.toLocaleDateString("en-PH", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
                  return (
                    <View key={date} style={styles.attCard}>
                      <View style={styles.attCardHeader}>
                        <Ionicons name="calendar-outline" size={16} color={C.primary} />
                        <Text style={styles.attCardDate}>{dateLabel}</Text>
                        <Text style={styles.attCardTotal}>{total} recorded</Text>
                      </View>
                      <View style={styles.attCardStats}>
                        <View style={[styles.attStat, { backgroundColor: C.present + "18" }]}>
                          <Text style={[styles.attStatNum, { color: C.present }]}>{present}</Text>
                          <Text style={[styles.attStatLabel, { color: C.present }]}>Present</Text>
                        </View>
                        <View style={[styles.attStat, { backgroundColor: C.late + "18" }]}>
                          <Text style={[styles.attStatNum, { color: C.late }]}>{late}</Text>
                          <Text style={[styles.attStatLabel, { color: C.late }]}>Late</Text>
                        </View>
                        <View style={[styles.attStat, { backgroundColor: C.absent + "18" }]}>
                          <Text style={[styles.attStatNum, { color: C.absent }]}>{absent}</Text>
                          <Text style={[styles.attStatLabel, { color: C.absent }]}>Absent</Text>
                        </View>
                      </View>
                    </View>
                  );
                })
              )}
            </ScrollView>
          )}

          {activeTab === "stats" && (
            <ScrollView contentContainerStyle={[styles.scrollContent, { paddingBottom: Platform.OS === "web" ? 100 : 80 }]} showsVerticalScrollIndicator={false}>
              <Text style={styles.sectionTitle}>Class Overview</Text>
              <View style={styles.statsGrid}>
                <StatCard icon="people-outline" label="Total Students" value={students.length} color={C.primary} />
                <StatCard icon="male-outline" label="Male Students" value={students.filter((s) => s.gender === "male").length} color={C.male} />
                <StatCard icon="female-outline" label="Female Students" value={students.filter((s) => s.gender === "female").length} color={C.female} />
                <StatCard icon="person-circle-outline" label="Registered Teachers" value={teacherCount} color={C.primary} />
                <StatCard icon="school-outline" label="Registered Students" value={studentCount} color={C.present} />
                <StatCard icon="person-remove-outline" label="Unregistered Students" value={unregisteredStudents} color={C.absent} />
                <StatCard icon="calendar-outline" label="Attendance Days" value={attendanceDays} color={C.gold} />
              </View>

              <Text style={[styles.sectionTitle, { marginTop: 20 }]}>12-Nickel Roster Status</Text>
              {students.map((s) => {
                const isReg = users.some((u) => u.studentId === s.studentId);
                return (
                  <View key={s.studentId} style={styles.rosterRow}>
                    <View style={[styles.rosterDot, { backgroundColor: isReg ? C.present : "#CBD5E1" }]} />
                    <Text style={styles.rosterName} numberOfLines={1}>{s.name}</Text>
                    <Text style={styles.rosterId}>{s.studentId}</Text>
                    <View style={[styles.rosterBadge, { backgroundColor: isReg ? C.present + "18" : "#F1F5F9" }]}>
                      <Text style={[styles.rosterBadgeText, { color: isReg ? C.present : "#94A3B8" }]}>
                        {isReg ? "Registered" : "No Account"}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </ScrollView>
          )}

          {activeTab === "settings" && (
            <ScrollView contentContainerStyle={[styles.scrollContent, { paddingBottom: Platform.OS === "web" ? 100 : 80 }]} showsVerticalScrollIndicator={false}>
              <Text style={styles.sectionTitle}>System Settings</Text>

              <View style={styles.settingCard}>
                <View style={styles.settingRow}>
                  <Ionicons name="shield-checkmark-outline" size={20} color={ADMIN_ACCENT} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.settingLabel}>Admin Password</Text>
                    <Text style={styles.settingValue}>{ADMIN_PASSWORD}</Text>
                  </View>
                  <Ionicons name="lock-closed-outline" size={16} color="#94A3B8" />
                </View>
                <View style={styles.settingDivider} />
                <View style={styles.settingRow}>
                  <Ionicons name="key-outline" size={20} color={C.primary} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.settingLabel}>Teacher Registration Code</Text>
                    <Text style={styles.settingValue}>{TEACHER_ADMIN_CODE}</Text>
                  </View>
                  <Ionicons name="lock-closed-outline" size={16} color="#94A3B8" />
                </View>
                <View style={styles.settingDivider} />
                <View style={styles.settingRow}>
                  <Ionicons name="school-outline" size={20} color={C.primary} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.settingLabel}>Section</Text>
                    <Text style={styles.settingValue}>Grade 12 - Nickel</Text>
                  </View>
                </View>
                <View style={styles.settingDivider} />
                <View style={styles.settingRow}>
                  <Ionicons name="calendar-outline" size={20} color={C.primary} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.settingLabel}>School Year</Text>
                    <Text style={styles.settingValue}>2025 - 2026</Text>
                  </View>
                </View>
              </View>

              <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Danger Zone</Text>
              <View style={styles.dangerCard}>
                <View style={styles.dangerRow}>
                  <Ionicons name="warning-outline" size={20} color="#DC2626" />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.dangerLabel}>Clear All Attendance Records</Text>
                    <Text style={styles.dangerDesc}>Permanently deletes all attendance data. Cannot be undone.</Text>
                  </View>
                  <Pressable
                    style={({ pressed }) => [styles.dangerBtn, { opacity: pressed ? 0.8 : 1 }]}
                    onPress={handleClearAttendance}
                  >
                    <Text style={styles.dangerBtnText}>Clear</Text>
                  </Pressable>
                </View>
              </View>
            </ScrollView>
          )}
        </>
      )}

      <Modal visible={resetModal.visible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Reset Password</Text>
            <Text style={styles.modalSub}>Set a new password for <Text style={{ fontFamily: "Inter_700Bold" }}>{resetModal.name}</Text></Text>
            {resetError ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={14} color="#DC2626" />
                <Text style={styles.errorText}>{resetError}</Text>
              </View>
            ) : null}
            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={18} color="#64748B" style={{ marginRight: 8 }} />
              <TextInput
                style={[styles.textInput, { flex: 1 }]}
                placeholder="New password (min. 4 chars)"
                placeholderTextColor="#94A3B8"
                value={newPassword}
                onChangeText={(t) => { setNewPassword(t); setResetError(""); }}
                secureTextEntry
                autoFocus
              />
            </View>
            <View style={styles.modalBtns}>
              <Pressable style={styles.modalCancelBtn} onPress={() => setResetModal({ visible: false, username: "", name: "" })}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.modalConfirmBtn} onPress={submitReset}>
                <Text style={styles.modalConfirmText}>Reset</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={logoutModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalIconRow}>
              <Ionicons name="log-out-outline" size={28} color="#DC2626" />
            </View>
            <Text style={styles.modalTitle}>Sign Out</Text>
            <Text style={styles.modalSub}>Sign out of the admin panel?</Text>
            <View style={styles.modalBtns}>
              <Pressable style={styles.modalCancelBtn} onPress={() => setLogoutModal(false)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable style={[styles.modalConfirmBtn, { backgroundColor: "#DC2626" }]} onPress={logout} testID="confirm-logout-btn">
                <Text style={styles.modalConfirmText}>Sign Out</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={confirmModal.visible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{confirmModal.title}</Text>
            <Text style={styles.modalSub}>{confirmModal.message}</Text>
            <View style={styles.modalBtns}>
              <Pressable style={styles.modalCancelBtn} onPress={() => setConfirmModal((m) => ({ ...m, visible: false }))}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.modalConfirmBtn, confirmModal.destructive && { backgroundColor: "#DC2626" }]}
                onPress={confirmModal.onConfirm}
              >
                <Text style={styles.modalConfirmText}>Confirm</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={successModal.visible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <Pressable style={styles.modalCard} onPress={() => setSuccessModal({ visible: false, message: "" })}>
            <View style={styles.modalIconRow}>
              <Ionicons name="checkmark-circle" size={36} color="#22C55E" />
            </View>
            <Text style={[styles.modalTitle, { textAlign: "center" }]}>Done!</Text>
            <Text style={[styles.modalSub, { textAlign: "center" }]}>{successModal.message}</Text>
            <Pressable style={[styles.modalConfirmBtn, { backgroundColor: "#22C55E" }]} onPress={() => setSuccessModal({ visible: false, message: "" })}>
              <Text style={styles.modalConfirmText}>OK</Text>
            </Pressable>
          </Pressable>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F8FAFC" },
  adminHeader: { paddingHorizontal: 16, paddingBottom: 0 },
  adminHeaderRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 14 },
  adminHeaderLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  adminTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: "#fff" },
  adminSub: { fontSize: 11, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.6)" },
  logoutBtn: { padding: 8 },
  tabScrollView: { marginBottom: 12 },
  tabRow: { flexDirection: "row", gap: 8, paddingBottom: 4 },
  adminTab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  adminTabActive: { backgroundColor: ADMIN_ACCENT },
  adminTabText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "rgba(255,255,255,0.7)" },
  adminTabTextActive: { color: ADMIN_COLOR },
  loadingContainer: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  loadingText: { fontSize: 14, fontFamily: "Inter_400Regular", color: "#64748B" },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    backgroundColor: "#fff",
    flexWrap: "wrap",
  },
  searchInput: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular", color: "#1E293B", minWidth: 100 },
  filterPills: { flexDirection: "row", gap: 6 },
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, backgroundColor: "#F1F5F9" },
  pillActive: { backgroundColor: C.primary },
  pillText: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: "#64748B" },
  pillTextActive: { color: "#fff" },
  listCount: { fontSize: 12, fontFamily: "Inter_400Regular", color: "#94A3B8", paddingHorizontal: 16, paddingVertical: 8 },
  listContent: { paddingHorizontal: 16, gap: 8, paddingTop: 4 },
  userRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  userAvatar: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  userInfo: { flex: 1 },
  userName: { fontSize: 13, fontFamily: "Inter_700Bold", color: "#1E293B" },
  userUsername: { fontSize: 11, fontFamily: "Inter_400Regular", color: "#94A3B8", marginTop: 2 },
  userRight: { alignItems: "flex-end", gap: 6 },
  roleBadge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  roleBadgeText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  userActions: { flexDirection: "row", gap: 6 },
  resetBtn: {
    width: 30, height: 30, borderRadius: 8, backgroundColor: "#EEF2FF",
    alignItems: "center", justifyContent: "center",
  },
  deleteBtn: {
    width: 30, height: 30, borderRadius: 8, backgroundColor: "#FEF2F2",
    alignItems: "center", justifyContent: "center",
  },
  emptyState: { alignItems: "center", gap: 8, paddingTop: 40 },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", color: "#94A3B8" },
  scrollContent: { padding: 16, gap: 10 },
  sectionBlock: { gap: 2, marginBottom: 4 },
  sectionTitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#1E293B" },
  sectionSub: { fontSize: 12, fontFamily: "Inter_400Regular", color: "#94A3B8" },
  attCard: { backgroundColor: "#fff", borderRadius: 14, padding: 14, gap: 10, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  attCardHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  attCardDate: { flex: 1, fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#1E293B" },
  attCardTotal: { fontSize: 12, fontFamily: "Inter_400Regular", color: "#94A3B8" },
  attCardStats: { flexDirection: "row", gap: 8 },
  attStat: { flex: 1, alignItems: "center", borderRadius: 10, paddingVertical: 8 },
  attStatNum: { fontSize: 18, fontFamily: "Inter_700Bold" },
  attStatLabel: { fontSize: 11, fontFamily: "Inter_500Medium", marginTop: 2 },
  statsGrid: { gap: 8 },
  statCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    borderLeftWidth: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  statIcon: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  statValue: { fontSize: 22, fontFamily: "Inter_700Bold", color: "#1E293B" },
  statLabel: { fontSize: 12, fontFamily: "Inter_400Regular", color: "#64748B" },
  rosterRow: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#fff", borderRadius: 12, padding: 10, marginBottom: 6 },
  rosterDot: { width: 8, height: 8, borderRadius: 4 },
  rosterName: { flex: 1, fontSize: 12, fontFamily: "Inter_600SemiBold", color: "#1E293B" },
  rosterId: { fontSize: 11, fontFamily: "Inter_400Regular", color: "#94A3B8", marginRight: 4 },
  rosterBadge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  rosterBadgeText: { fontSize: 10, fontFamily: "Inter_700Bold" },
  settingCard: { backgroundColor: "#fff", borderRadius: 16, padding: 4, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  settingRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
  settingLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#1E293B" },
  settingValue: { fontSize: 12, fontFamily: "Inter_400Regular", color: "#64748B", marginTop: 2 },
  settingDivider: { height: 1, backgroundColor: "#F1F5F9", marginHorizontal: 14 },
  dangerCard: { backgroundColor: "#FFF5F5", borderRadius: 16, padding: 4, borderWidth: 1, borderColor: "#FECACA" },
  dangerRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
  dangerLabel: { fontSize: 13, fontFamily: "Inter_700Bold", color: "#DC2626" },
  dangerDesc: { fontSize: 11, fontFamily: "Inter_400Regular", color: "#EF4444", marginTop: 2 },
  dangerBtn: { backgroundColor: "#DC2626", borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8 },
  dangerBtnText: { fontSize: 13, fontFamily: "Inter_700Bold", color: "#fff" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", alignItems: "center", padding: 24 },
  modalCard: { backgroundColor: "#fff", borderRadius: 20, padding: 24, width: "100%", maxWidth: 360, gap: 16 },
  modalTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: "#1E293B" },
  modalSub: { fontSize: 13, fontFamily: "Inter_400Regular", color: "#64748B", marginTop: -8 },
  errorBox: { flexDirection: "row", alignItems: "center", backgroundColor: "#FEF2F2", borderRadius: 10, padding: 10, gap: 6 },
  errorText: { flex: 1, fontSize: 12, fontFamily: "Inter_400Regular", color: "#DC2626" },
  inputWrapper: { flexDirection: "row", alignItems: "center", borderWidth: 1.5, borderColor: "#E2E8F0", borderRadius: 12, backgroundColor: "#F8FAFC", paddingHorizontal: 12 },
  textInput: { paddingVertical: 12, fontSize: 14, fontFamily: "Inter_400Regular", color: "#1E293B" },
  modalBtns: { flexDirection: "row", gap: 10 },
  modalCancelBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: "#F1F5F9", alignItems: "center" },
  modalCancelText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: "#64748B" },
  modalConfirmBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: C.primary, alignItems: "center" },
  modalConfirmText: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#fff" },
  modalIconRow: { alignItems: "center", paddingBottom: 4 },
});
