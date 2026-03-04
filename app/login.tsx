import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useAuth } from "@/contexts/AuthContext";
import Colors from "@/constants/colors";

const C = Colors.light;

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { login } = useAuth();
  const [activeTab, setActiveTab] = useState<"teacher" | "student">("teacher");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const passwordRef = useRef<TextInput>(null);

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      setError("Please fill in all fields.");
      return;
    }
    setLoading(true);
    setError("");
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const result = await login(username, password);
    setLoading(false);
    if (!result.success) {
      setError(result.error || "Login failed.");
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const switchTab = (tab: "teacher" | "student") => {
    setActiveTab(tab);
    setUsername("");
    setPassword("");
    setError("");
  };

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[C.primary, "#0050D0", "#0068E8"]}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Pressable
          style={[styles.adminIconBtn, { top: insets.top + 12 }]}
          onPress={() => router.push("/admin-login")}
          hitSlop={10}
        >
          <MaterialCommunityIcons name="shield-crown" size={20} color="rgba(255,255,255,0.55)" />
        </Pressable>

        <View style={[styles.headerContent, { paddingTop: insets.top + 20 }]}>
          <View style={styles.logoRow}>
            <View style={styles.logoCircle}>
              <MaterialCommunityIcons name="school" size={36} color={C.primary} />
            </View>
          </View>
          <Text style={styles.headerTitle}>DepEd ClassTrack</Text>
          <Text style={styles.headerSub}>Grade 12 - Nickel</Text>
          <Text style={styles.headerSchool}>Student Information System</Text>
        </View>

        <View style={styles.tabRow}>
          <Pressable
            style={[styles.tabBtn, activeTab === "teacher" && styles.tabBtnActive]}
            onPress={() => switchTab("teacher")}
          >
            <Ionicons
              name="person-circle-outline"
              size={16}
              color={activeTab === "teacher" ? C.primary : "rgba(255,255,255,0.7)"}
            />
            <Text style={[styles.tabText, activeTab === "teacher" && styles.tabTextActive]}>
              Teacher
            </Text>
          </Pressable>
          <Pressable
            style={[styles.tabBtn, activeTab === "student" && styles.tabBtnActive]}
            onPress={() => switchTab("student")}
          >
            <Ionicons
              name="people-outline"
              size={16}
              color={activeTab === "student" ? C.primary : "rgba(255,255,255,0.7)"}
            />
            <Text style={[styles.tabText, activeTab === "student" && styles.tabTextActive]}>
              Student
            </Text>
          </Pressable>
        </View>
      </LinearGradient>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={[styles.formContainer, { paddingBottom: insets.bottom + 24 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {activeTab === "teacher" ? "Teacher Sign In" : "Student Sign In"}
            </Text>
            <Text style={styles.cardSub}>
              {activeTab === "teacher"
                ? "Enter your teacher credentials"
                : "Enter your Student ID and last name as password"}
            </Text>

            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={16} color="#DC2626" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                {activeTab === "teacher" ? "Username" : "Student ID"}
              </Text>
              <View style={styles.inputWrapper}>
                <Ionicons
                  name={activeTab === "teacher" ? "person-outline" : "id-card-outline"}
                  size={20}
                  color={C.textSecondary}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.textInput}
                  placeholder={activeTab === "teacher" ? "e.g. teacher" : "e.g. M001 or F001"}
                  placeholderTextColor="#9AA3B2"
                  value={username}
                  onChangeText={(t) => { setUsername(t); setError(""); }}
                  autoCapitalize="none"
                  returnKeyType="next"
                  onSubmitEditing={() => passwordRef.current?.focus()}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                {activeTab === "teacher" ? "Password" : "Password (Last Name)"}
              </Text>
              <View style={styles.inputWrapper}>
                <Ionicons
                  name="lock-closed-outline"
                  size={20}
                  color={C.textSecondary}
                  style={styles.inputIcon}
                />
                <TextInput
                  ref={passwordRef}
                  style={[styles.textInput, { flex: 1 }]}
                  placeholder={
                    activeTab === "teacher" ? "Enter password" : "e.g. SANTOS"
                  }
                  placeholderTextColor="#9AA3B2"
                  value={password}
                  onChangeText={(t) => { setPassword(t); setError(""); }}
                  secureTextEntry={!showPassword}
                  returnKeyType="done"
                  onSubmitEditing={handleLogin}
                  autoCapitalize={activeTab === "student" ? "characters" : "none"}
                />
                <Pressable onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                  <Ionicons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={20}
                    color={C.textSecondary}
                  />
                </Pressable>
              </View>
            </View>

            {activeTab === "student" && (
              <View style={styles.hintBox}>
                <Ionicons name="information-circle-outline" size={16} color={C.primary} />
                <Text style={styles.hintText}>
                  If you registered an account, use your custom password. If not, use your last name in ALL CAPS (e.g., SANTOS).
                </Text>
              </View>
            )}

            <Pressable
              style={({ pressed }) => [styles.loginBtn, { opacity: pressed ? 0.88 : 1 }]}
              onPress={handleLogin}
              disabled={loading}
            >
              <LinearGradient
                colors={[C.primary, "#0050D0"]}
                style={styles.loginBtnGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Ionicons name="log-in-outline" size={20} color="#fff" />
                    <Text style={styles.loginBtnText}>Sign In</Text>
                  </>
                )}
              </LinearGradient>
            </Pressable>
          </View>

          <View style={styles.demoBox}>
            <Text style={styles.demoTitle}>Demo Credentials</Text>
            <Text style={styles.demoLine}>
              Teacher: username <Text style={styles.demoBold}>teacher</Text> / password{" "}
              <Text style={styles.demoBold}>deped2024</Text>
            </Text>
            <Text style={styles.demoLine}>
              Student: ID <Text style={styles.demoBold}>M001</Text> / password{" "}
              <Text style={styles.demoBold}>BACUS</Text>
            </Text>
          </View>

          <View style={styles.signupRow}>
            <Text style={styles.signupRowText}>Don't have an account?</Text>
            <Pressable onPress={() => router.push("/signup")}>
              <Text style={styles.signupRowLink}>Create Account</Text>
            </Pressable>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Department of Education | Republic of the Philippines
            </Text>
            <Text style={styles.footerText}>Maka-Diyos, Maka-tao, Makakalikasan, Makabansa</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F4F6FB" },
  header: {
    paddingBottom: 0,
  },
  adminIconBtn: {
    position: "absolute",
    right: 16,
    zIndex: 10,
    padding: 8,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  headerContent: {
    alignItems: "center",
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  logoRow: {
    marginBottom: 12,
  },
  logoCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  headerTitle: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    color: "#fff",
    letterSpacing: 0.5,
  },
  headerSub: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: "rgba(255,255,255,0.9)",
    marginTop: 2,
  },
  headerSchool: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.7)",
    marginTop: 4,
    letterSpacing: 0.5,
  },
  tabRow: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.15)",
    margin: 16,
    borderRadius: 12,
    padding: 4,
  },
  tabBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 9,
  },
  tabBtnActive: {
    backgroundColor: "#fff",
  },
  tabText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
  },
  tabTextActive: {
    color: "#0038A8",
  },
  formContainer: {
    padding: 16,
    gap: 12,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    gap: 16,
  },
  cardTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: "#1A1A2E",
  },
  cardSub: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "#5A6070",
    marginTop: -8,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF2F2",
    borderRadius: 10,
    padding: 12,
    gap: 8,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "#DC2626",
  },
  inputGroup: { gap: 6 },
  inputLabel: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: "#1A1A2E",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#E0E6F0",
    borderRadius: 12,
    backgroundColor: "#F8FAFF",
    paddingHorizontal: 12,
  },
  inputIcon: { marginRight: 8 },
  textInput: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: "#1A1A2E",
  },
  eyeBtn: { padding: 4 },
  hintBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#EEF2FF",
    borderRadius: 10,
    padding: 12,
    gap: 8,
  },
  hintText: {
    flex: 1,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "#0038A8",
    lineHeight: 18,
  },
  loginBtn: {
    borderRadius: 14,
    overflow: "hidden",
    marginTop: 4,
  },
  loginBtnGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
  },
  loginBtnText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#fff",
    letterSpacing: 0.3,
  },
  demoBox: {
    backgroundColor: "#FFFBEB",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#FDE68A",
    gap: 4,
  },
  demoTitle: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
    color: "#92400E",
    marginBottom: 4,
  },
  demoLine: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "#78350F",
  },
  demoBold: {
    fontFamily: "Inter_700Bold",
    color: "#92400E",
  },
  signupRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  signupRowText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#5A6070",
  },
  signupRowLink: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: "#0038A8",
  },
  footer: {
    alignItems: "center",
    gap: 4,
    paddingTop: 8,
  },
  footerText: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    color: "#9AA3B2",
    textAlign: "center",
  },
});
