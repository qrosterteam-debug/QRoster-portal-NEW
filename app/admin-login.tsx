import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Platform,
  ActivityIndicator,
  KeyboardAvoidingView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useAuth } from "@/contexts/AuthContext";

const ADMIN_COLOR = "#1E293B";
const ADMIN_ACCENT = "#F59E0B";

export default function AdminLoginScreen() {
  const insets = useSafeAreaInsets();
  const { adminLogin } = useAuth();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const handleLogin = async () => {
    if (!password.trim()) { setError("Enter the admin password."); return; }
    setLoading(true);
    setError("");
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    const result = await adminLogin(password);
    setLoading(false);
    if (!result.success) {
      setError(result.error ?? "Incorrect password.");
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[ADMIN_COLOR, "#0F172A", "#1E293B"]}
        style={[styles.header, { paddingTop: topPad + 16 }]}
      >
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="rgba(255,255,255,0.7)" />
        </Pressable>
        <View style={styles.adminBadge}>
          <MaterialCommunityIcons name="shield-crown" size={40} color={ADMIN_ACCENT} />
        </View>
        <Text style={styles.headerTitle}>Admin Access</Text>
        <Text style={styles.headerSub}>DepEd ClassTrack System Administrator</Text>
        <View style={styles.warningBadge}>
          <Ionicons name="warning-outline" size={13} color={ADMIN_ACCENT} />
          <Text style={styles.warningText}>Restricted — Authorized Personnel Only</Text>
        </View>
      </LinearGradient>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={[styles.body, { paddingBottom: insets.bottom + 24 }]}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>System Administrator Login</Text>
            <Text style={styles.cardSub}>Enter your admin password to access the control panel.</Text>

            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={16} color="#DC2626" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Admin Password</Text>
              <View style={styles.inputWrapper}>
                <MaterialCommunityIcons name="shield-key-outline" size={20} color="#64748B" style={{ marginRight: 8 }} />
                <TextInput
                  style={[styles.textInput, { flex: 1 }]}
                  placeholder="Enter admin password"
                  placeholderTextColor="#94A3B8"
                  value={password}
                  onChangeText={(t) => { setPassword(t); setError(""); }}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  returnKeyType="done"
                  onSubmitEditing={handleLogin}
                />
                <Pressable onPress={() => setShowPassword((v) => !v)} style={{ padding: 4 }}>
                  <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color="#64748B" />
                </Pressable>
              </View>
            </View>

            <View style={styles.demoBox}>
              <Ionicons name="information-circle-outline" size={15} color={ADMIN_ACCENT} />
              <Text style={styles.demoText}>
                Demo password: <Text style={styles.demoBold}>admin2025</Text>
              </Text>
            </View>

            <Pressable
              style={({ pressed }) => [styles.loginBtn, { opacity: pressed ? 0.88 : 1 }]}
              onPress={handleLogin}
              disabled={loading}
            >
              <LinearGradient
                colors={[ADMIN_ACCENT, "#D97706"]}
                style={styles.loginBtnGrad}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                {loading ? (
                  <ActivityIndicator color="#1E293B" />
                ) : (
                  <>
                    <MaterialCommunityIcons name="shield-crown" size={20} color="#1E293B" />
                    <Text style={styles.loginBtnText}>Access Admin Panel</Text>
                  </>
                )}
              </LinearGradient>
            </Pressable>
          </View>

          <Pressable style={styles.backToLogin} onPress={() => router.back()}>
            <Ionicons name="arrow-back-circle-outline" size={18} color="#64748B" />
            <Text style={styles.backToLoginText}>Back to Login</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F8FAFC" },
  header: {
    alignItems: "center",
    paddingHorizontal: 24,
    paddingBottom: 32,
    gap: 10,
  },
  backBtn: {
    position: "absolute",
    left: 20,
    top: 16,
    padding: 8,
    alignSelf: "flex-start",
  },
  adminBadge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "rgba(245,158,11,0.15)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "rgba(245,158,11,0.4)",
    marginTop: 8,
  },
  headerTitle: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: "#fff",
    letterSpacing: 0.3,
  },
  headerSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.6)",
  },
  warningBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(245,158,11,0.15)",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "rgba(245,158,11,0.3)",
  },
  warningText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: "#F59E0B",
  },
  body: {
    flex: 1,
    padding: 16,
    gap: 12,
    justifyContent: "center",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 24,
    gap: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  cardTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: "#1E293B" },
  cardSub: { fontSize: 13, fontFamily: "Inter_400Regular", color: "#64748B", lineHeight: 20, marginTop: -8 },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF2F2",
    borderRadius: 10,
    padding: 12,
    gap: 8,
  },
  errorText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", color: "#DC2626" },
  inputGroup: { gap: 6 },
  inputLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#1E293B" },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 12,
  },
  textInput: {
    paddingVertical: 14,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: "#1E293B",
  },
  demoBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FFFBEB",
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: "#FDE68A",
  },
  demoText: { fontSize: 12, fontFamily: "Inter_400Regular", color: "#92400E" },
  demoBold: { fontFamily: "Inter_700Bold", color: "#92400E" },
  loginBtn: { borderRadius: 14, overflow: "hidden", marginTop: 4 },
  loginBtnGrad: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
  },
  loginBtnText: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#1E293B" },
  backToLogin: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  backToLoginText: { fontSize: 14, fontFamily: "Inter_400Regular", color: "#64748B" },
});
