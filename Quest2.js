import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useQuestAction, Point } from "native-activations";

export default function Quest2({ authSession, onBack }) {
  const [playerCardKey, setPlayerCardKey] = useState(0);
  const { trigger, loading, error, successMessage } = useQuestAction("blog");

  const handleCompleteQuest = async () => {
    await trigger();
    setPlayerCardKey((prev) => prev + 1);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {onBack && (
        <TouchableOpacity onPress={onBack} style={{ marginBottom: 16 }}>
          <Text style={{ color: "#94a3b8", fontSize: 14, fontWeight: "600" }}>← Back Home</Text>
        </TouchableOpacity>
      )}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginBottom: 16,
          justifyContent: "space-between",
        }}
      >
        <Text style={[styles.title, { marginBottom: 0 }]}>
          Welcome to the Blog
        </Text>
        <Point
          actionName="blog"
          email={authSession?.email}
          refresh={playerCardKey}
        />
      </View>

      <Text style={styles.paragraph}>
        This is a sample blog post. By reading this content and clicking the
        button below, you can earn points as part of your quest. Gamification
        helps increase engagement and makes learning fun!
      </Text>

      <Text style={styles.paragraph}>
        We are exploring how to integrate quests and reward systems seamlessly
        into native mobile applications using React Native and Expo.
      </Text>

      {!!error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
      {!!successMessage && (
        <View style={styles.successBox}>
          <Text style={styles.successText}>{successMessage}</Text>
        </View>
      )}

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginTop: 24,
          gap: 12,
        }}
      >
        <TouchableOpacity
          onPress={handleCompleteQuest}
          disabled={loading}
          activeOpacity={0.85}
          style={[styles.buttonWrapper, { flex: 1 }]}
        >
          <View
            style={[
              styles.button,
              { backgroundColor: loading ? "#4338ca" : "#6366f1" },
            ]}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.buttonText}>Complete Quest</Text>
            )}
          </View>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 24,
    backgroundColor: "#0f172a",
    justifyContent: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#f8fafc",
    marginBottom: 16,
  },
  paragraph: {
    fontSize: 16,
    color: "#cbd5e1",
    lineHeight: 24,
    marginBottom: 16,
  },
  buttonWrapper: { marginTop: 0 },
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
  errorBox: {
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.2)",
    padding: 12,
    marginBottom: 16,
  },
  errorText: { color: "#fca5a5", fontSize: 13, textAlign: "center" },
  successBox: {
    backgroundColor: "rgba(52, 211, 153, 0.1)",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(52, 211, 153, 0.2)",
    padding: 12,
    marginBottom: 16,
  },
  successText: { color: "#6ee7b7", fontSize: 13, textAlign: "center" },
});
