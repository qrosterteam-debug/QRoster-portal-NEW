import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { useAuth } from "@/contexts/AuthContext";
import { students } from "@/data/students";
import Colors from "@/constants/colors";

const C = Colors.light;

function InfoRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIconWrap}>
        <Ionicons name={icon as any} size={18} color={C.primary} />
      </View>
      <View style={styles.infoContent}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const isTeacher = user?.role === "teacher";
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const studentData = !isTeacher
    ? students.find((s) => s.studentId === user?.studentId)
    : null;

  const initials = user?.name
    ? user.name.split(",")[0].trim().substring(0, 2).toUpperCase()
    : "??";

  const handleLogout = () => {
    Alert.alert(
      "Sign Out",
      "Are you sure you want to sign out?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Sign Out",
          style: "destructive",
          onPress: async () => {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            await logout();
          },
        },
      ]
    );
  };

  const maleCount = students.filter((s) => s.gender === "male").length;
  const femaleCount = students.filter((s) => s.gender === "female").length;

  return (
    <ScrollView
      contentContainerStyle={[
        styles.container,
        {
          paddingTop: topPad + 16,
          paddingBottom: Platform.OS === "web" ? 34 + 84 : 100,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <LinearGradient
        colors={[C.primary, "#0050D0"]}
        style={styles.profileCard}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.avatarCircle}>
          {isTeacher ? (
            <MaterialCommunityIcons name="school" size={36} color={C.primary} />
          ) : (
            <Text style={styles.avatarText}>{initials}</Text>
          )}
        </View>
        <Text style={styles.profileName}>{user?.name ?? "Unknown"}</Text>
        <View style={styles.roleBadge}>
          <Ionicons
            name={isTeacher ? "person-circle-outline" : "school-outline"}
            size={13}
            color={C.primary}
          />
          <Text style={styles.roleBadgeText}>
            {isTeacher ? "Class Adviser" : "Student"}
          </Text>
        </View>
        <Text style={styles.profileSection}>Grade 12 - Nickel</Text>
      </LinearGradient>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Account Details</Text>
        <InfoRow
          icon="person-outline"
          label="Username / ID"
          value={user?.username ?? "-"}
        />
        <View style={styles.divider} />
        <InfoRow
          icon={isTeacher ? "ribbon-outline" : "id-card-outline"}
          label="Role"
          value={isTeacher ? "Teacher (Class Adviser)" : "Student"}
        />
        <View style={styles.divider} />
        <InfoRow
          icon="book-outline"
          label="Section"
          value="Grade 12 - Nickel"
        />
        <View style={styles.divider} />
        <InfoRow
          icon="school-outline"
          label="School Year"
          value="2025 - 2026"
        />
        {studentData && (
          <>
            <View style={styles.divider} />
            <InfoRow
              icon={studentData.gender === "male" ? "male-outline" : "female-outline"}
              label="Gender"
              value={studentData.gender === "male" ? "Male" : "Female"}
            />
          </>
        )}
      </View>

      {isTeacher && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Class Overview</Text>
          <View style={styles.classStatsRow}>
            <View style={styles.classStat}>
              <Text style={styles.classStatNum}>{students.length}</Text>
              <Text style={styles.classStatLabel}>Total</Text>
            </View>
            <View style={[styles.classStatDivider]} />
            <View style={styles.classStat}>
              <Text style={[styles.classStatNum, { color: C.male }]}>{maleCount}</Text>
              <Text style={styles.classStatLabel}>Male</Text>
            </View>
            <View style={[styles.classStatDivider]} />
            <View style={styles.classStat}>
              <Text style={[styles.classStatNum, { color: C.female }]}>{femaleCount}</Text>
              <Text style={styles.classStatLabel}>Female</Text>
            </View>
          </View>
        </View>
      )}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Department of Education</Text>
        <View style={styles.depedStrip}>
          <View style={[styles.depedColor, { backgroundColor: C.primary }]} />
          <View style={[styles.depedColor, { backgroundColor: C.red }]} />
          <View style={[styles.depedColor, { backgroundColor: C.gold }]} />
        </View>
        <Text style={styles.depedMotto}>
          Maka-Diyos, Maka-tao, Makakalikasan, Makabansa
        </Text>
        <Text style={styles.depedVision}>
          DepEd envisions every learner to be a Filipino who passionately loves his/her country and whose values and competencies enable him/her to realize his/her full potential.
        </Text>
      </View>

      <Pressable
        style={({ pressed }) => [styles.logoutBtn, { opacity: pressed ? 0.85 : 1 }]}
        onPress={handleLogout}
      >
        <Ionicons name="log-out-outline" size={20} color="#DC2626" />
        <Text style={styles.logoutText}>Sign Out</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    gap: 16,
    backgroundColor: "#F4F6FB",
  },
  profileCard: {
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    gap: 8,
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  avatarText: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    color: C.primary,
  },
  profileName: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: "#fff",
    textAlign: "center",
  },
  roleBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  roleBadgeText: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
    color: C.primary,
  },
  profileSection: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.8)",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    gap: 12,
  },
  cardTitle: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
    color: "#9AA3B2",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  infoIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
  },
  infoContent: { flex: 1 },
  infoLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    color: "#9AA3B2",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  infoValue: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: "#1A1A2E",
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: "#F0F4FF",
  },
  classStatsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingVertical: 8,
  },
  classStat: { alignItems: "center", gap: 4, flex: 1 },
  classStatNum: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    color: "#1A1A2E",
  },
  classStatLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: "#9AA3B2",
  },
  classStatDivider: {
    width: 1,
    height: 40,
    backgroundColor: "#E0E6F0",
  },
  depedStrip: {
    flexDirection: "row",
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
    gap: 2,
  },
  depedColor: { flex: 1, borderRadius: 2 },
  depedMotto: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: C.primary,
    textAlign: "center",
    fontStyle: "italic",
  },
  depedVision: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "#5A6070",
    lineHeight: 18,
    textAlign: "center",
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#FEF2F2",
    borderRadius: 16,
    paddingVertical: 16,
    borderWidth: 1.5,
    borderColor: "#FECACA",
  },
  logoutText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#DC2626",
  },
});
