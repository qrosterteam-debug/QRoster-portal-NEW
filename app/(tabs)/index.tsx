import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useAuth } from "@/contexts/AuthContext";
import Colors from "@/constants/colors";
import { students } from "@/data/students";

const C = Colors.light;

interface StepProps {
  number: number;
  title: string;
  description: string;
  icon: string;
}

function StepCard({ number, title, description, icon }: StepProps) {
  return (
    <View style={styles.stepCard}>
      <View style={styles.stepNumWrap}>
        <LinearGradient colors={[C.primary, "#0050D0"]} style={styles.stepNumGrad}>
          <Text style={styles.stepNum}>{number}</Text>
        </LinearGradient>
      </View>
      <View style={styles.stepContent}>
        <View style={styles.stepHeader}>
          <Ionicons name={icon as any} size={18} color={C.primary} />
          <Text style={styles.stepTitle}>{title}</Text>
        </View>
        <Text style={styles.stepDesc}>{description}</Text>
      </View>
    </View>
  );
}

const TEACHER_STEPS: StepProps[] = [
  {
    number: 1,
    icon: "people-outline",
    title: "View Student Roster",
    description:
      "Tap the Students tab to see the full list of 12-Nickel students. You can search by name or ID, and filter by gender.",
  },
  {
    number: 2,
    icon: "checkmark-circle-outline",
    title: "Take Attendance",
    description:
      "Go to the Attendance tab. Select a date, then mark each student as Present, Absent, or Late. Tap Save when done.",
  },
  {
    number: 3,
    icon: "bar-chart-outline",
    title: "Review Attendance Summary",
    description:
      "In the Attendance tab, switch to Summary view to see totals for each student across all recorded dates.",
  },
  {
    number: 4,
    icon: "person-circle-outline",
    title: "Your Profile",
    description:
      "Visit the Profile tab to see your account details and log out when finished.",
  },
];

const STUDENT_STEPS: StepProps[] = [
  {
    number: 1,
    icon: "id-card-outline",
    title: "Your Student Profile",
    description:
      "Your account is linked to your Student ID. Visit the Profile tab to see your name and section details.",
  },
  {
    number: 2,
    icon: "people-outline",
    title: "View Classmates",
    description:
      "Go to the Students tab to see the complete list of your classmates in Grade 12 - Nickel, organized by gender.",
  },
  {
    number: 3,
    icon: "checkmark-done-outline",
    title: "Check Your Attendance",
    description:
      "Tap the Attendance tab to view your attendance record. You can see which days you were marked Present, Absent, or Late.",
  },
  {
    number: 4,
    icon: "lock-closed-outline",
    title: "Keep Your Account Safe",
    description:
      "Your password is your last name. Do not share your Student ID and password with anyone.",
  },
];

function StatPill({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View style={[styles.statPill, { borderColor: color + "33" }]}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const isTeacher = user?.role === "teacher";
  const steps = isTeacher ? TEACHER_STEPS : STUDENT_STEPS;

  const male = students.filter((s) => s.gender === "male").length;
  const female = students.filter((s) => s.gender === "female").length;

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { paddingTop: topPad + 16, paddingBottom: Platform.OS === "web" ? 34 + 84 : 100 }]}
      showsVerticalScrollIndicator={false}
    >
      <LinearGradient
        colors={[C.primary, "#0050D0"]}
        style={styles.heroBanner}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.heroStripe} />
        <View style={styles.heroContent}>
          <View style={styles.heroBadge}>
            <MaterialCommunityIcons name="school" size={14} color={C.primary} />
            <Text style={styles.heroBadgeText}>DepEd ClassTrack</Text>
          </View>
          <Text style={styles.heroTitle}>
            {isTeacher ? "Welcome, Teacher!" : `Hello, ${user?.name?.split(",")[0] ?? "Student"}!`}
          </Text>
          <Text style={styles.heroSub}>Grade 12 - Nickel | School Year 2025-2026</Text>
        </View>
        <View style={styles.heroStats}>
          <StatPill label="Total" value={students.length} color="#fff" />
          <StatPill label="Male" value={male} color={C.gold} />
          <StatPill label="Female" value={female} color="#FFB3D1" />
        </View>
      </LinearGradient>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionIcon}>
            <Ionicons name="book-outline" size={18} color={C.primary} />
          </View>
          <Text style={styles.sectionTitle}>
            {isTeacher ? "How to Use This App (Teacher)" : "How to Use This App (Student)"}
          </Text>
        </View>
        <Text style={styles.sectionSub}>
          {isTeacher
            ? "A quick guide on managing your 12-Nickel class."
            : "A quick guide on navigating your class records."}
        </Text>
      </View>

      <View style={styles.stepsContainer}>
        {steps.map((step) => (
          <StepCard key={step.number} {...step} />
        ))}
      </View>

      <View style={styles.infoCard}>
        <View style={styles.infoCardHeader}>
          <Ionicons name="shield-checkmark-outline" size={20} color={C.primary} />
          <Text style={styles.infoCardTitle}>Republic Act 10173</Text>
        </View>
        <Text style={styles.infoCardText}>
          All student information displayed in this system is protected under the Data Privacy Act of 2012. Unauthorized access or disclosure is strictly prohibited.
        </Text>
      </View>

      <View style={styles.depedFooter}>
        <Text style={styles.depedFooterText}>
          Department of Education | Republic of the Philippines
        </Text>
        <Text style={styles.depedFooterText}>
          Maka-Diyos, Maka-tao, Makakalikasan, Makabansa
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    gap: 16,
    backgroundColor: "#F4F6FB",
  },
  heroBanner: {
    borderRadius: 20,
    padding: 20,
    overflow: "hidden",
    gap: 16,
  },
  heroStripe: {
    position: "absolute",
    right: -20,
    top: -20,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(255,255,255,0.07)",
  },
  heroContent: { gap: 6 },
  heroBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#fff",
    alignSelf: "flex-start",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  heroBadgeText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    color: "#0038A8",
    letterSpacing: 0.3,
  },
  heroTitle: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  heroSub: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.8)",
  },
  heroStats: {
    flexDirection: "row",
    gap: 10,
  },
  statPill: {
    flex: 1,
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 12,
    paddingVertical: 10,
    borderWidth: 1,
  },
  statValue: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  statLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    color: "rgba(255,255,255,0.75)",
    marginTop: 2,
  },
  section: { gap: 4 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sectionIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#1A1A2E",
    flex: 1,
  },
  sectionSub: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "#5A6070",
    paddingLeft: 40,
  },
  stepsContainer: { gap: 10 },
  stepCard: {
    flexDirection: "row",
    gap: 12,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  stepNumWrap: { paddingTop: 2 },
  stepNumGrad: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  stepNum: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  stepContent: { flex: 1, gap: 6 },
  stepHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  stepTitle: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: "#1A1A2E",
    flex: 1,
  },
  stepDesc: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "#5A6070",
    lineHeight: 20,
  },
  infoCard: {
    backgroundColor: "#EEF2FF",
    borderRadius: 16,
    padding: 16,
    gap: 8,
    borderLeftWidth: 4,
    borderLeftColor: C.primary,
  },
  infoCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  infoCardTitle: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: C.primary,
  },
  infoCardText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "#3730A3",
    lineHeight: 18,
  },
  depedFooter: {
    alignItems: "center",
    gap: 4,
    paddingVertical: 8,
  },
  depedFooterText: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    color: "#9AA3B2",
    textAlign: "center",
  },
});
