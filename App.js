import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  Animated,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import {
  NativeReactSdkProvider,
  PlayerCard,
  PlayerProvider,
} from "native-activations";
import { NavigationContainer } from "@react-navigation/native";
import axios from "axios";

const API_BASE_URL = "https://native-be-test.onrender.com";
const STORAGE_KEY = "@pitch_space_session";
const TIMEOUT_MS = 60000; // 60s — enough for Render cold start

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fetchWithTimeout = (url, options, ms = TIMEOUT_MS) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  return fetch(url, { ...options, signal: controller.signal }).finally(() =>
    clearTimeout(timer),
  );
};

// ─── Login Screen ─────────────────────────────────────────────────────────────

const LoginScreen = ({ onLogin }) => {
  const [email, setEmail] = useState("");
  const [circleName, setCircleName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [waking, setWaking] = useState(false); // cold start notice

  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const slideAnim = React.useRef(new Animated.Value(40)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const isValidEmail = (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);

  const handleLogin = async () => {
    setError("");
    setWaking(false);
    if (!email.trim()) return setError("Please enter your email address.");
    if (!isValidEmail(email))
      return setError("Please enter a valid email address.");
    if (!circleName.trim()) return setError("Please enter a circle name.");

    setLoading(true);

    // Show cold-start notice after 4s if still loading
    const wakingTimer = setTimeout(() => setWaking(true), 4000);

    try {
      const response = await fetchWithTimeout(`${API_BASE_URL}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          circleName: circleName.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.error || "Login failed. Please try again.");
        return;
      }

      // Flatten data.data into session instead of spreading the whole response
      const session = {
        ...data.data, // accessToken, refreshToken, expiresIn, player
        email: email.trim(),
        circleName: circleName.trim(),
      };

      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(session));
      onLogin(session);
    } catch (err) {
      if (err.name === "AbortError") {
        setError("Server took too long to respond. Please try again.");
      } else {
        setError("Could not connect to server. Check your connection.");
      }
    } finally {
      clearTimeout(wakingTimer);
      setLoading(false);
      setWaking(false);
    }
  };

  return (
    <View style={styles.mainContainer}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={["#0f172a", "#1e293b", "#334155"]}
        style={styles.background}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View
            style={[
              styles.card,
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
            ]}
          >
            <View style={styles.logoContainer}>
              <LinearGradient
                colors={["#6366f1", "#8b5cf6"]}
                style={styles.logoCircle}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.logoText}>NA</Text>
              </LinearGradient>
            </View>

            <Text style={styles.title}>Welcome Back</Text>
            <Text style={styles.subtitle}>
              Sign in to continue to Native Activations
            </Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email Address</Text>
              <TextInput
                style={[
                  styles.input,
                  error && !email ? styles.inputError : null,
                ]}
                placeholder="you@example.com"
                placeholderTextColor="#475569"
                onChangeText={setEmail}
                value={email}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                selectionColor="#6366f1"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Circle Name</Text>
              <TextInput
                style={[
                  styles.input,
                  error && !circleName ? styles.inputError : null,
                ]}
                placeholder="e.g. Fitness Warriors"
                placeholderTextColor="#475569"
                onChangeText={setCircleName}
                value={circleName}
                autoCorrect={false}
                selectionColor="#6366f1"
              />
            </View>

            {!!error && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {/* Cold start notice */}
            {waking && !error && (
              <View style={styles.wakingBox}>
                <ActivityIndicator
                  color="#f59e0b"
                  size="small"
                  style={{ marginRight: 8 }}
                />
                <Text style={styles.wakingText}>
                  Waking up server, please wait…
                </Text>
              </View>
            )}

            <TouchableOpacity
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.85}
              style={styles.buttonWrapper}
            >
              <LinearGradient
                colors={
                  loading ? ["#334155", "#334155"] : ["#6366f1", "#8b5cf6"]
                }
                style={styles.button}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.buttonText}>Continue →</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

// ─── Main App Content ─────────────────────────────────────────────────────────

const AppContent = ({ user, onLogout }) => {
  const [name, setName] = useState("");
  const [playerCardKey, setPlayerCardKey] = useState(0);

  const Token = "0ee243ae-b951-444d-9b68-978f004be54e";
  const PhotoUrl =
    "https://t3.ftcdn.net/jpg/03/62/62/38/240_F_362623835_hWuknRs6ba51XU1Hd19QrSmzmv3bGVGo.jpg";

  useEffect(() => {
    setPlayerCardKey((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (user?.accessToken) {
      axios.defaults.headers.common["Authorization"] =
        `Bearer ${user.accessToken}`;
    }
  }, [user]);

  return (
    <NativeReactSdkProvider token={Token}>
      <View style={styles.mainContainer}>
        <StatusBar barStyle="light-content" />
        <LinearGradient
          colors={["#0f172a", "#1e293b", "#334155"]}
          style={styles.background}
        />

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.card}>
              <View style={styles.userBadge}>
                <View style={styles.userDot} />
                <Text style={styles.userBadgeText}>{user.circleName}</Text>
              </View>

              <Text style={styles.title}>Welcome</Text>
              <Text style={styles.subtitle}>
                Native Activations SDK Integrated
              </Text>

              <View style={styles.sdkComponentContainer}>
                <PlayerProvider>
                  <PlayerCard
                    key={playerCardKey}
                    Name={user.player?.name ?? user.email}
                    email={user.email}
                    PhotoUrl={PhotoUrl}
                  />
                </PlayerProvider>
              </View>

              {/* <View style={styles.divider} />

              <TextInput
                style={styles.input}
                placeholder="Type your name..."
                placeholderTextColor="#94a3b8"
                onChangeText={(text) => setName(text)}
                value={name}
                selectionColor="#6366f1"
              />

              <View style={styles.resultContainer}>
                <Text style={styles.resultText}>
                  {name ? (
                    <>
                      This is a test duh,{" "}
                      <Text style={styles.highlight}>{name}</Text>!
                    </>
                  ) : (
                    "Your greeting will appear here"
                  )}
                </Text>
              </View> */}

              <TouchableOpacity
                onPress={onLogout}
                activeOpacity={0.85}
                style={[styles.buttonWrapper, { marginTop: 20 }]}
              >
                <View style={[styles.button, { backgroundColor: "#ef4444" }]}>
                  <Text style={styles.buttonText}>Log Out</Text>
                </View>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </NativeReactSdkProvider>
  );
};

// ─── Root ─────────────────────────────────────────────────────────────────────

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        if (stored) setUser(JSON.parse(stored));
      })
      .catch(() => {})
      .finally(() => setChecking(false));
  }, []);

  const handleLogout = async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setUser(null);
  };

  if (checking) {
    return (
      <View
        style={[
          styles.mainContainer,
          { alignItems: "center", justifyContent: "center" },
        ]}
      >
        <LinearGradient
          colors={["#0f172a", "#1e293b", "#334155"]}
          style={styles.background}
        />
        <ActivityIndicator color="#6366f1" size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {user ? (
        <AppContent user={user} onLogout={handleLogout} />
      ) : (
        <LoginScreen onLogin={setUser} />
      )}
    </NavigationContainer>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  mainContainer: { flex: 1 },
  background: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0 },
  keyboardView: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    paddingVertical: 50,
  },

  card: {
    width: "100%",
    maxWidth: 450,
    backgroundColor: "rgba(30, 41, 59, 0.7)",
    borderRadius: 24,
    padding: 32,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.58,
    shadowRadius: 16,
    elevation: 24,
  },

  logoContainer: { alignItems: "center", marginBottom: 24 },
  logoCircle: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: 1,
  },

  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#f8fafc",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 15,
    color: "#94a3b8",
    marginBottom: 28,
    textAlign: "center",
    lineHeight: 22,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#94a3b8",
    marginBottom: 8,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },

  inputGroup: { marginBottom: 16 },
  input: {
    height: 52,
    width: "100%",
    backgroundColor: "rgba(15, 23, 42, 0.5)",
    borderColor: "rgba(255, 255, 255, 0.1)",
    borderWidth: 1,
    paddingHorizontal: 18,
    borderRadius: 14,
    fontSize: 15,
    color: "#f8fafc",
  },
  inputError: { borderColor: "rgba(239, 68, 68, 0.5)" },

  errorBox: {
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.2)",
    padding: 12,
    marginBottom: 16,
  },
  errorText: { color: "#fca5a5", fontSize: 13, textAlign: "center" },

  wakingBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(245, 158, 11, 0.1)",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(245, 158, 11, 0.2)",
    padding: 12,
    marginBottom: 16,
  },
  wakingText: { color: "#fcd34d", fontSize: 13, flex: 1 },

  buttonWrapper: { marginTop: 8 },
  button: {
    height: 52,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.3,
  },

  userBadge: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginBottom: 12,
  },
  userDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#34d399" },
  userBadgeText: {
    color: "#34d399",
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 0.5,
  },

  sdkComponentContainer: { width: "100%", marginBottom: 20, borderRadius: 16 },
  divider: {
    height: 1,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    width: "100%",
    marginVertical: 20,
  },
  resultContainer: {
    padding: 20,
    backgroundColor: "rgba(99, 102, 241, 0.1)",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(99, 102, 241, 0.2)",
  },
  resultText: {
    fontSize: 18,
    color: "#e2e8f0",
    textAlign: "center",
    lineHeight: 28,
  },
  highlight: { fontWeight: "bold", color: "#818cf8" },
});
