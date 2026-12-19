import { Link, useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { colors, radius, spacing } from "../../constants/theme";
import { supabase } from "../../lib/supabase";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Signup() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSignup() {
    if (!fullName.trim())
      return Alert.alert("Missing name", "Please enter your name.");
    if (!EMAIL_RE.test(email.trim()))
      return Alert.alert(
        "Invalid email",
        "Please enter a valid email address.",
      );
    if (password.length < 6)
      return Alert.alert("Weak password", "Use at least 6 characters.");
    if (password !== confirm)
      return Alert.alert("Passwords differ", "The two passwords do not match.");

    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: { data: { full_name: fullName.trim() } },
    });
    setBusy(false);

    if (error) {
      Alert.alert("Could not sign up", error.message);
      return;
    }

    // If email confirmation is ON in Supabase there is no session yet.
    if (!data.session) {
      Alert.alert(
        "Check your email",
        "We sent you a confirmation link. Open it, then log in.",
        [{ text: "OK", onPress: () => router.replace("/login") }],
      );
    }
    // If confirmation is OFF, the (auth) layout sees the session and redirects to "/".
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.brand}>Join Rahitales</Text>
        <Text style={styles.subtitle}>
          Share your journeys. Inspire other travellers.
        </Text>

        <View style={styles.form}>
          <Text style={styles.label}>Name</Text>
          <TextInput
            style={styles.input}
            value={fullName}
            onChangeText={setFullName}
            placeholder="Your name"
            autoComplete="name"
          />

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="At least 6 characters"
            secureTextEntry
            autoCapitalize="none"
          />

          <Text style={styles.label}>Confirm password</Text>
          <TextInput
            style={styles.input}
            value={confirm}
            onChangeText={setConfirm}
            placeholder="Repeat password"
            secureTextEntry
            autoCapitalize="none"
          />

          <Pressable
            style={[styles.button, busy && { opacity: 0.6 }]}
            onPress={handleSignup}
            disabled={busy}
          >
            {busy ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Create account</Text>
            )}
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Text style={styles.muted}>Already have an account? </Text>
          <Link href="/login" style={styles.link}>
            Log in
          </Link>
        </View>

        <Pressable
          onPress={() => router.replace("/")}
          style={{ marginTop: spacing.lg }}
        >
          <Text style={styles.guest}>Continue as guest</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: "center", padding: spacing.lg },
  brand: {
    fontSize: 30,
    fontWeight: "800",
    textAlign: "center",
    color: colors.text,
  },
  subtitle: {
    textAlign: "center",
    color: colors.muted,
    marginTop: spacing.xs,
    marginBottom: spacing.xl,
  },
  form: { gap: spacing.sm },
  label: { fontWeight: "600", color: colors.text, marginTop: spacing.sm },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 14,
    fontSize: 16,
    backgroundColor: colors.card,
  },
  button: {
    backgroundColor: colors.primary,
    padding: 15,
    borderRadius: radius.md,
    alignItems: "center",
    marginTop: spacing.md,
  },
  buttonText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: spacing.lg,
  },
  muted: { color: colors.muted },
  link: { color: colors.primary, fontWeight: "700" },
  guest: {
    textAlign: "center",
    color: colors.muted,
    textDecorationLine: "underline",
  },
});
