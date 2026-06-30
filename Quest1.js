import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  Switch,
  ActivityIndicator,
  TouchableOpacity,
  useWindowDimensions,
} from "react-native";
import { useQuestAction, Point } from "native-activations";

export default function Quest1({ authSession, onBack }) {
  const { width: windowWidth } = useWindowDimensions();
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
        style={[
          styles.headerRow,
          windowWidth < 340 && styles.headerRowNarrow,
        ]}
      >
        <Text
          style={[
            styles.header,
            windowWidth < 380 && styles.headerCompact,
          ]}
        >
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
    width: "100%",
    minWidth: 0,
    paddingVertical: 24,
    paddingHorizontal: 12,
    backgroundColor: "#0f172a",
    justifyContent: "center",
  },
  headerRow: {
    width: "100%",
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
    gap: 12,
  },
  headerRowNarrow: {
    alignItems: "flex-start",
    flexDirection: "column",
  },
  header: {
    flex: 1,
    minWidth: 0,
    fontSize: 24,
    fontWeight: "800",
    color: "#f8fafc",
    textAlign: "center",
  },
  headerCompact: {
    fontSize: 21,
    lineHeight: 27,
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
