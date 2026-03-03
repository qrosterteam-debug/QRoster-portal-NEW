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
import { useAuth, TEACHER_ADMIN_CODE } from "@/contexts/AuthContext";
import { students } from "@/data/students";
import Colors from "@/constants/colors";

const C = Colors.light;

type Role = "teacher" | "student";

function InputField({
  label,
  icon,
  value,
  onChangeText,
  placeholder,
  secure,
  autoCapitalize,
  keyboardType,
  hint,
  nextRef,
  onSubmit,
}: {
  label: string;
  icon: string;
  value: string;
  onChangeText: (t: string) => void;
  placeholder: string;
  secure?: boolean;
  autoCapitalize?: "none" | "characters" | "words" | "sentences";
  keyboardType?: "default" | "email-address";
  hint?: string;
  nextRef?: React.RefObject<TextInput | null>;
  onSubmit?: () => void;
}) {
  const [show, setShow] = useState(false);
  return (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={styles.inputWrapper}>
        <Ionicons name={icon as any} size={20} color={C.textSecondary} style={{ marginRight: 8 }} />
        <TextInput
          style={[styles.textInput, { flex: 1 }]}
          placeholder={placeholder}
          placeholderTextColor="#9AA3B2"
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secure && !show}
          autoCapitalize={autoCapitalize ?? "none"}
          keyboardType={keyboardType ?? "default"}
          returnKeyType={nextRef ? "next" : "done"}
          onSubmitEditing={() => {
            if (nextRef?.current) nextRef.current.focus();
            else onSubmit?.();
          }}
        />
        {secure && (
          <Pressable onPress={() => setShow((v) => !v)} style={{ padding: 4 }}>
            <Ionicons
              name={show ? "eye-off-outline" : "eye-outline"}
              size={20}
              color={C.textSecondary}
            />
          </Pressable>
        )}
      </View>
      {hint && <Text style={styles.hintText}>{hint}</Text>}
    </View>
  );
}

export default function SignupScreen() {
  const insets = useSafeAreaInsets();
  const { registerTeacher, registerStudent } = useAuth();
  const [role, setRole] = useState<Role>("teacher");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [tName, setTName] = useState("");
  const [tUsername, setTUsername] = useState("");
  const [tPassword, setTPassword] = useState("");
  const [tConfirm, setTConfirm] = useState("");
  const [tCode, setTCode] = useState("");

  const [sId, setSId] = useState("");
  const [sPassword, setSPassword] = useState("");
  const [sConfirm, setSConfirm] = useState("");

  const tUsernameRef = useRef<TextInput>(null);
  const tPasswordRef = useRef<TextInput>(null);
  const tConfirmRef = useRef<TextInput>(null);
  const tCodeRef = useRef<TextInput>(null);
  const sPasswordRef = useRef<TextInput>(null);
  const sConfirmRef = useRef<TextInput>(null);

  const matchedStudent = students.find(
    (s) => s.studentId.toUpperCase() === sId.trim().toUpperCase()
  );

  const handleSignup = async () => {
    setError("");
    setSuccess("");

    if (role === "teacher") {
      if (!tName.trim() || !tUsername.trim() || !tPassword.trim() || !tCode.trim()) {
        setError("Please fill in all fields.");
        return;
      }
      if (tPassword.trim() !== tConfirm.trim()) {
        setError("Passwords do not match.");
        return;
      }
      if (tPassword.trim().length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }
      setLoading(true);
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const result = await registerTeacher(tName, tUsername, tPassword, tCode);
      setLoading(false);
      if (!result.success) {
        setError(result.error ?? "Registration failed.");
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    } else {
      if (!sId.trim() || !sPassword.trim()) {
        setError("Please fill in all fields.");
        return;
      }
      if (!matchedStudent) {
        setError("Student ID not found in 12-Nickel class list.");
        return;
      }
      if (sPassword.trim() !== sConfirm.trim()) {
        setError("Passwords do not match.");
        return;
      }
      if (sPassword.trim().length < 4) {
        setError("Password must be at least 4 characters.");
        return;
      }
      setLoading(true);
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const result = await registerStudent(sId, sPassword);
      setLoading(false);
      if (!result.success) {
        setError(result.error ?? "Registration failed.");
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    }
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[C.primary, "#0050D0", "#0068E8"]}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={[styles.headerContent, { paddingTop: topPad + 8 }]}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </Pressable>
          <View style={styles.logoCircle}>
            <MaterialCommunityIcons name="account-plus" size={32} color={C.primary} />
          </View>
          <Text style={styles.headerTitle}>Create Account</Text>
          <Text style={styles.headerSub}>DepEd ClassTrack · 12-Nickel</Text>
        </View>

        <View style={styles.tabRow}>
          <Pressable
            style={[styles.tabBtn, role === "teacher" && styles.tabBtnActive]}
            onPress={() => { setRole("teacher"); setError(""); }}
          >
            <Ionicons
              name="person-circle-outline"
              size={15}
              color={role === "teacher" ? C.primary : "rgba(255,255,255,0.75)"}
            />
            <Text style={[styles.tabText, role === "teacher" && styles.tabTextActive]}>
              Teacher
            </Text>
          </Pressable>
          <Pressable
            style={[styles.tabBtn, role === "student" && styles.tabBtnActive]}
            onPress={() => { setRole("student"); setError(""); }}
          >
            <Ionicons
              name="people-outline"
              size={15}
              color={role === "student" ? C.primary : "rgba(255,255,255,0.75)"}
            />
            <Text style={[styles.tabText, role === "student" && styles.tabTextActive]}>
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
          contentContainerStyle={[
            styles.formContainer,
            { paddingBottom: insets.bottom + 24 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={16} color="#DC2626" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <View style={styles.card}>
            {role === "teacher" ? (
              <>
                <Text style={styles.cardTitle}>Teacher Registration</Text>
                <Text style={styles.cardSub}>
                  You need a registration code from your school admin to sign up as a teacher.
                </Text>
                <InputField
                  label="Full Name"
                  icon="person-outline"
                  value={tName}
                  onChangeText={(t) => { setTName(t); setError(""); }}
                  placeholder="e.g. Juan dela Cruz"
                  autoCapitalize="words"
                  nextRef={tUsernameRef}
                />
                <InputField
                  label="Username"
                  icon="at-outline"
                  value={tUsername}
                  onChangeText={(t) => { setTUsername(t.toLowerCase().replace(/\s/g, "")); setError(""); }}
                  placeholder="e.g. jdelacruz"
                  nextRef={tPasswordRef}
                />
                <InputField
                  label="Password"
                  icon="lock-closed-outline"
                  value={tPassword}
                  onChangeText={(t) => { setTPassword(t); setError(""); }}
                  placeholder="Min. 6 characters"
                  secure
                  nextRef={tConfirmRef}
                />
                <InputField
                  label="Confirm Password"
                  icon="lock-closed-outline"
                  value={tConfirm}
                  onChangeText={(t) => { setTConfirm(t); setError(""); }}
                  placeholder="Re-enter password"
                  secure
                  nextRef={tCodeRef}
                />
                <InputField
                  label="Teacher Registration Code"
                  icon="key-outline"
                  value={tCode}
                  onChangeText={(t) => { setTCode(t); setError(""); }}
                  placeholder="Enter code given by school admin"
                  onSubmit={handleSignup}
                />
                <View style={styles.codeHintBox}>
                  <Ionicons name="shield-outline" size={15} color={C.primary} />
                  <Text style={styles.codeHintText}>
                    Demo code: <Text style={styles.codeHintBold}>{TEACHER_ADMIN_CODE}</Text>
                  </Text>
                </View>
              </>
            ) : (
              <>
                <Text style={styles.cardTitle}>Student Registration</Text>
                <Text style={styles.cardSub}>
                  Enter your Student ID from the 12-Nickel class list, then set a password.
                </Text>

                <InputField
                  label="Student ID"
                  icon="id-card-outline"
                  value={sId}
                  onChangeText={(t) => { setSId(t); setError(""); }}
                  placeholder="e.g. M001, F001"
                  autoCapitalize="characters"
                  nextRef={sPasswordRef}
                />

                {matchedStudent && (
                  <View style={styles.studentFoundBox}>
                    <Ionicons name="checkmark-circle" size={18} color={C.present} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.studentFoundName}>{matchedStudent.name}</Text>
                      <Text style={styles.studentFoundSection}>
                        {matchedStudent.section} ·{" "}
                        {matchedStudent.gender === "male" ? "Male" : "Female"}
                      </Text>
                    </View>
                  </View>
                )}

                {sId.trim().length >= 3 && !matchedStudent && (
                  <View style={styles.notFoundBox}>
                    <Ionicons name="close-circle" size={16} color={C.absent} />
                    <Text style={styles.notFoundText}>
                      ID not found in 12-Nickel class list.
                    </Text>
                  </View>
                )}

                <InputField
                  label="Password"
                  icon="lock-closed-outline"
                  value={sPassword}
                  onChangeText={(t) => { setSPassword(t); setError(""); }}
                  placeholder="Min. 4 characters"
                  secure
                  hint="Choose something memorable — you can use your nickname or a number combination."
                  nextRef={sConfirmRef}
                />
                <InputField
                  label="Confirm Password"
                  icon="lock-closed-outline"
                  value={sConfirm}
                  onChangeText={(t) => { setSConfirm(t); setError(""); }}
                  placeholder="Re-enter password"
                  secure
                  onSubmit={handleSignup}
                />
              </>
            )}

            <Pressable
              style={({ pressed }) => [styles.submitBtn, { opacity: pressed ? 0.88 : 1 }]}
              onPress={handleSignup}
              disabled={loading}
            >
              <LinearGradient
                colors={[C.primary, "#0050D0"]}
                style={styles.submitBtnGrad}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Ionicons name="person-add-outline" size={20} color="#fff" />
                    <Text style={styles.submitBtnText}>Create Account</Text>
                  </>
                )}
              </LinearGradient>
            </Pressable>
          </View>

          <View style={styles.loginRow}>
            <Text style={styles.loginRowText}>Already have an account?</Text>
            <Pressable onPress={() => router.back()}>
              <Text style={styles.loginRowLink}>Sign In</Text>
            </Pressable>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Department of Education | Republic of the Philippines
            </Text>
            <Text style={styles.footerText}>
              Maka-Diyos, Maka-tao, Makakalikasan, Makabansa
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F4F6FB" },
  header: { paddingBottom: 0 },
  headerContent: {
    alignItems: "center",
    paddingHorizontal: 24,
    paddingBottom: 20,
    gap: 8,
  },
  backBtn: {
    position: "absolute",
    left: 20,
    top: 0,
    padding: 8,
    alignSelf: "flex-start",
  },
  logoCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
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
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  headerSub: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.8)",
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
  tabBtnActive: { backgroundColor: "#fff" },
  tabText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
  },
  tabTextActive: { color: "#0038A8" },
  formContainer: {
    padding: 16,
    gap: 12,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF2F2",
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "#DC2626",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 24,
    gap: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 3,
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
    lineHeight: 20,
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
  textInput: {
    paddingVertical: 14,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: "#1A1A2E",
  },
  hintText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "#9AA3B2",
    lineHeight: 17,
  },
  studentFoundBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#F0FDF4",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#BBF7D0",
  },
  studentFoundName: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
    color: "#15803D",
  },
  studentFoundSection: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "#16A34A",
    marginTop: 2,
  },
  notFoundBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FEF2F2",
    borderRadius: 10,
    padding: 10,
  },
  notFoundText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "#DC2626",
  },
  codeHintBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#EEF2FF",
    borderRadius: 10,
    padding: 10,
  },
  codeHintText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "#3730A3",
  },
  codeHintBold: {
    fontFamily: "Inter_700Bold",
    color: "#0038A8",
  },
  submitBtn: {
    borderRadius: 14,
    overflow: "hidden",
    marginTop: 4,
  },
  submitBtnGrad: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
  },
  submitBtnText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  loginRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  loginRowText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#5A6070",
  },
  loginRowLink: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: C.primary,
  },
  footer: {
    alignItems: "center",
    gap: 4,
    paddingTop: 4,
  },
  footerText: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    color: "#9AA3B2",
    textAlign: "center",
  },
});
