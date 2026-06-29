import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  Switch,
  ActivityIndicator,
  TouchableOpacity
} from "react-native";
import { useQuestAction, Point } from "native-activations";

export default function Quest1({ authSession, onBack }) {
  const [playerCardKey, setPlayerCardKey] = useState(0);
  const [isEnabled, setIsEnabled] = useState(false);
  const { trigger, loading, error, successMessage } =
    useQuestAction("subscribe");

  const toggleSwitch = async (newValue) => {
    setIsEnabled(newValue);
    if (newValue && !isEnabled) {
      await trigger();
      setPlayerCardKey((prev) => prev + 1);
    }
  };

  return (
    <View style={styles.container}>
      {onBack && (
        <TouchableOpacity onPress={onBack} style={{ marginBottom: 16 }}>
          <Text style={{ color: "#94a3b8", fontSize: 14, fontWeight: "600" }}>← Back Home</Text>
        </TouchableOpacity>
      )}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginBottom: 24,
          justifyContent: "space-between",
        }}
      >
        <Text style={[styles.header, { marginBottom: 0 }]}>
          Get points by subscribing
        </Text>
        <Point
          actionName="subscribe"
          email={authSession?.email}
          refresh={playerCardKey}
        />
      </View>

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

      <View style={styles.actionContainer}>
        <Switch
          trackColor={{ false: "#767577", true: "#81b0ff" }}
          thumbColor={isEnabled ? "#6366f1" : "#f4f3f4"}
          ios_backgroundColor="#3e3e3e"
          onValueChange={toggleSwitch}
          value={isEnabled}
          disabled={loading || isEnabled}
        />

        {loading && <ActivityIndicator color="#6366f1" size="small" />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: "#0f172a",
    justifyContent: "center",
  },
  header: {
    fontSize: 24,
    fontWeight: "800",
    color: "#f8fafc",
    marginBottom: 20,
    textAlign: "center",
  },
  actionContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    gap: 12,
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
