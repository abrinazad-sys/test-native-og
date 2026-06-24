import React, { useState, useEffect } from "react";
import { StyleSheet, Text, View, StatusBar, ScrollView, TouchableOpacity, ActivityIndicator, Modal, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Keyboard, useWindowDimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import axios from "axios";
import { NativeReactSdkProvider, PlayerCard, PlayerProvider, useQuestAction, Point, UserHabitQuest, useArcadeQuests, SurveyQuest, SurveyQuestion } from "native-activations";
import { NavigationContainer } from "@react-navigation/native";

const SDK_TOKEN = "0ee243ae-b951-444d-9b68-978f004be54e";
const PLAYER_EMAIL = "1era@fixscal.com";
const PLAYER_NAME = "Test Era1";
const QUEST_ACTION_NAME = "Button";
const PHOTO_URL ="https://t3.ftcdn.net/jpg/03/62/62/38/240_F_362623835_hWuknRs6ba51XU1Hd19QrSmzmv3bGVGo.jpg";

// ─── Quest Section (must render inside NativeReactSdkProvider) ───────────────

const QuestSection = ({ isCompact }) => {
  const [playerCardKey, setPlayerCardKey] = useState(0);
  const [userHabits, setUserHabits] = useState([]);
  const [surveys, setSurveys] = useState([]);
  const [isServeyGoClicked, setIsServeyGoClicked] = useState(false);
  const [isAnswerIsCompleted, setIsAnswerIsCompleted] = useState(false);
  const [, setSurveyNudgesOverlay] = useState(false);
  const [questId, setQuestId] = useState(null);
  const [surveyName, setSurveyName] = useState(null);
  const { trigger, loading, error, successMessage } = useQuestAction(QUEST_ACTION_NAME);

  const { fetchQuests, quests: fetchedQuests } = useArcadeQuests();

  useEffect(() => {
    fetchQuests().catch(err => console.error("Failed to fetch quests:", err));
  }, [playerCardKey, fetchQuests]);

  useEffect(() => {
    if (fetchedQuests) {
      const habits = fetchedQuests.filter(q => q.questCategory === "User Habit Quest");
      setUserHabits(habits);

      const surveyQuests = fetchedQuests.filter(q => q.name === "Tell us about youself" || q.name === "Book");
      setSurveys(surveyQuests);
    }
  }, [fetchedQuests]);

  const handleCompleteQuest = async () => {
    await trigger();
    setPlayerCardKey((prev) => prev + 1);
  };

  const handleSurveyComplete = async () => {
    setIsAnswerIsCompleted(true);
    setSurveyNudgesOverlay(true);
    setIsServeyGoClicked(false);
    setPlayerCardKey((prev) => prev + 1);
  };

  return (
    <>
      <View style={styles.sdkComponentContainer}>
        <PlayerProvider>
          <PlayerCard
            key={playerCardKey}
            Name={PLAYER_NAME}
            email={PLAYER_EMAIL}
            PhotoUrl={PHOTO_URL}
          />
        </PlayerProvider>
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

      <View style={[styles.actionRow, isCompact && styles.actionRowCompact]}>
        <TouchableOpacity
          onPress={handleCompleteQuest}
          disabled={loading}
          activeOpacity={0.85}
          style={[styles.buttonWrapper, { flex: 1, marginTop: 0 }]}
        >
          <LinearGradient
            colors={loading ? ["#334155", "#334155"] : ["#6366f1", "#8b5cf6"]}
            style={styles.button}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.buttonText}>Complete Quest</Text>
            )}
          </LinearGradient>
        </TouchableOpacity>

        <Point actionName={QUEST_ACTION_NAME} email={PLAYER_EMAIL} refresh={playerCardKey} />
      </View>

      {userHabits.filter(q => q.actionName === "Button").length > 0 && (
        <View style={[styles.questBlock, isCompact && styles.questBlockCompact]}>
          <Text style={[styles.subtitle, styles.sectionTitle, isCompact && styles.subtitleCompact]}>
            Active Quests ({QUEST_ACTION_NAME})
          </Text>
          <UserHabitQuest
            userHabitQuest={userHabits.filter(q => q.actionName === "Button")}
            handleCloseSuccess={() => {}}
            setUserHabitNuggesOverlay={() => {}}
            setQuestId={() => {}}
          />
        </View>
      )}

      {surveys.length > 0 && (
        <View style={[styles.questBlock, isCompact && styles.questBlockCompact]}>
          <Text style={[styles.subtitle, styles.sectionTitle, isCompact && styles.subtitleCompact]}>
            Survey Quests
          </Text>
          <SurveyQuest
            serveyQuest={surveys}
            setIsServeyGoClicked={setIsServeyGoClicked}
            setQuestId={setQuestId}
            isAnswerIsCompleted={isAnswerIsCompleted}
            setIsAnswerIsCompleted={setIsAnswerIsCompleted}
            setSurveyNudgesOverlay={setSurveyNudgesOverlay}
            SurveyNameGet={setSurveyName}
          />
        </View>
      )}

      <Modal
        transparent={true}
        visible={isServeyGoClicked}
        animationType="fade"
        onRequestClose={() => setIsServeyGoClicked(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={styles.modalOverlay}>
              {isServeyGoClicked && (
                <SurveyQuestion
                  email={PLAYER_EMAIL}
                  onClose={() => setIsServeyGoClicked(false)}
                  setIsFinisedClickedServey={setIsAnswerIsCompleted}
                  questId={questId}
                  setSurveyNudgesOverlay={setSurveyNudgesOverlay}
                  setSurveyQuestGoBtn={() => {}}
                  photoUrl={PHOTO_URL}
                  PlayerName={PLAYER_NAME}
                  surveyName={surveyName}
                  onSurveyComplete={handleSurveyComplete}
                />
              )}
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
};

// ─── Main App Content ─────────────────────────────────────────────────────────

const AppContent = () => {
  const { width } = useWindowDimensions();
  const isCompact = width < 420;

  return (
    <NativeReactSdkProvider token={SDK_TOKEN} email={PLAYER_EMAIL}>
      <View style={styles.mainContainer}>
        <StatusBar barStyle="light-content" />
        <LinearGradient
          colors={["#0f172a", "#1e293b", "#334155"]}
          style={styles.background}
        />

        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            isCompact && styles.scrollContentCompact,
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.card, isCompact && styles.cardCompact]}>
            <View style={[styles.logoContainer, isCompact && styles.logoContainerCompact]}>
              <LinearGradient
                colors={["#6366f1", "#8b5cf6"]}
                style={[styles.logoCircle, isCompact && styles.logoCircleCompact]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={[styles.logoText, isCompact && styles.logoTextCompact]}>NA</Text>
              </LinearGradient>
            </View>

            <Text style={[styles.title, isCompact && styles.titleCompact]}>
              Native Activations
            </Text>
            <Text style={[styles.subtitle, isCompact && styles.subtitleCompact]}>
              SDK Demo Without JWT
            </Text>

            <QuestSection isCompact={isCompact} />
          </View>
        </ScrollView>
      </View>
    </NativeReactSdkProvider>
  );
};

// ─── Root ─────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <NavigationContainer>
      <AppContent />
    </NavigationContainer>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  mainContainer: { flex: 1 },
  background: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0 },
  scrollContent: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    paddingVertical: 50,
  },
  scrollContentCompact: {
    paddingHorizontal: 8,
    paddingVertical: 24,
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
  cardCompact: {
    borderRadius: 16,
    paddingHorizontal: 8,
    paddingVertical: 20,
  },

  logoContainer: { alignItems: "center", marginBottom: 24 },
  logoContainerCompact: { marginBottom: 16 },
  logoCircle: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  logoCircleCompact: {
    width: 52,
    height: 52,
    borderRadius: 16,
  },
  logoText: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: 1,
  },
  logoTextCompact: { fontSize: 18 },

  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#f8fafc",
    marginBottom: 8,
    textAlign: "center",
  },
  titleCompact: {
    fontSize: 24,
    lineHeight: 30,
  },
  subtitle: {
    fontSize: 15,
    color: "#94a3b8",
    marginBottom: 28,
    textAlign: "center",
    lineHeight: 22,
  },
  subtitleCompact: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    textAlign: "left",
    marginBottom: 12,
    color: "#f8fafc",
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

  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    width: "100%",
  },
  actionRowCompact: { gap: 8 },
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

  questBlock: { marginTop: 24, width: "100%" },
  questBlockCompact: { marginTop: 18 },
  sdkComponentContainer: {
    width: "100%",
    marginBottom: 20,
    borderRadius: 16,
    alignItems: "flex-start",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
});
