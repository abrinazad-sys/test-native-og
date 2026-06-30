import React, { useState, useEffect } from "react";
import { StyleSheet, Text, View, StatusBar, ScrollView, TouchableOpacity, ActivityIndicator, Modal, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Keyboard, useWindowDimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { NativeReactSdkProvider, PlayerCard, PlayerProvider, useQuestAction, Point, UserHabitQuest, useArcadeQuests, SurveyQuest, SurveyQuestion, ReferralsQuest, Leaderboard, NdugesServeyQuestOverlay } from "native-activations";
import { NavigationContainer } from "@react-navigation/native";
import Quest1 from "./Quest1";
import Quest2 from "./Quest2";

const SDK_TOKEN = "0ee243ae-b951-444d-9b68-978f004be54e";
const PLAYER_EMAIL = "qtestxalive7208@fixscal.com";
const PLAYER_NAME = "Abrin Era 2";
const QUEST_ACTION_NAME = "Dev test 1";
const PHOTO_URL =
  "https://t3.ftcdn.net/jpg/03/62/62/38/240_F_362623835_hWuknRs6ba51XU1Hd19QrSmzmv3bGVGo.jpg";

// ─── Quest Section (must render inside NativeReactSdkProvider) ───────────────

const QuestSection = ({ onNavigate }) => {
  const [playerCardKey, setPlayerCardKey] = useState(0);
  const [userHabits, setUserHabits] = useState([]);
  const [surveys, setSurveys] = useState([]);
  const [referrals, setReferrals] = useState([]);
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [myRowData, setMyRowData] = useState(null);
  const [isServeyGoClicked, setIsServeyGoClicked] = useState(false);
  const [questId, setQuestId] = useState(null);
  const [surveyName, setSurveyName] = useState(null);
  const [surveyNudgesOverlay, setSurveyNudgesOverlay] = useState(false);
  const { trigger, loading, error, successMessage } = useQuestAction(QUEST_ACTION_NAME);

  const { fetchQuests, quests: fetchedQuests } = useArcadeQuests();

  useEffect(() => {
    fetchQuests().catch(err => console.error("Failed to fetch quests:", err));
  }, [playerCardKey, fetchQuests]);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const response = await fetch("https://dev.api.pitch.space/api/leader-board", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: PLAYER_EMAIL,
            token: SDK_TOKEN,
          })
        });

        if (response.ok) {
          const json = await response.json();
          if (json.data) {
            let leaderboard = json.data;
            leaderboard.sort((a, b) => b.points - a.points);
            leaderboard = leaderboard.map((player, index) => ({
              ...player,
              rank: index + 1,
            }));
            let myRow = leaderboard.find((player) => player._id === PLAYER_EMAIL);
            if (!myRow) {
              myRow = { _id: PLAYER_EMAIL, points: 0, rank: leaderboard.length > 0 ? leaderboard.length + 1 : 1, name: PLAYER_NAME };
            }
            setMyRowData(myRow);
            setLeaderboardData(leaderboard);
          }
        }
      } catch (err) {
        console.error("Leaderboard fetch error:", err);
      }
    };
    fetchLeaderboard();

    if (fetchedQuests) {
      const habits = fetchedQuests.filter(q => q.questCategory === "User Habit Quest");
      setUserHabits(habits);

      const surveyQuests = fetchedQuests.filter(q => q.name === "Book" || q.name === "it is ok");
      setSurveys(surveyQuests);

      const referralQuests = fetchedQuests.filter(q => q.questCategory === "Referral Quest");
      setReferrals(referralQuests);
    }
  }, [playerCardKey, fetchedQuests]);

  const handleCompleteQuest = async () => {
    await trigger();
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
            onGoClicked={(url) => {
              const route = url.replace(/^\/+/, "");
              if (route && onNavigate) onNavigate(route);
            }}
          />
        </PlayerProvider>
      </View>

      <View style={{ flexDirection: "row", gap: 12, marginBottom: 16, width: "100%" }}>
        <TouchableOpacity onPress={() => onNavigate("quest1")} activeOpacity={0.85} style={[styles.buttonWrapper, { flex: 1, marginTop: 0 }]}>
          <View style={[styles.button, { backgroundColor: "rgba(99,102,241,0.15)", borderWidth: 1, borderColor: "rgba(99,102,241,0.3)" }]}>
            <Text style={[styles.buttonText, { color: "#818cf8" }]}>Quest 1</Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onNavigate("quest2")} activeOpacity={0.85} style={[styles.buttonWrapper, { flex: 1, marginTop: 0 }]}>
          <View style={[styles.button, { backgroundColor: "rgba(99,102,241,0.15)", borderWidth: 1, borderColor: "rgba(99,102,241,0.3)" }]}>
            <Text style={[styles.buttonText, { color: "#818cf8" }]}>Quest 2</Text>
          </View>
        </TouchableOpacity>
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

      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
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

      {userHabits.filter(q => q.actionName === "subscribe").length > 0 && (
        <View style={{ marginTop: 24, width: "100%" }}>
          <Text style={[styles.subtitle, { textAlign: "left", marginBottom: 12, color: "#f8fafc" }]}>
            Active Quests ({QUEST_ACTION_NAME})
          </Text>
          <UserHabitQuest
            userHabitQuest={userHabits.filter(q => q.actionName === "subscribe" || q.actionName === "blog")}
            handleCloseSuccess={() => {}}
            setUserHabitNuggesOverlay={() => {}}
            setQuestId={() => {}}
            onGoClicked={(url) => {
              if (url) {
                const route = url.replace(/^\/+/, "");
                onNavigate(route);
              }
            }}
          />
        </View>
      )}

      {surveys.length > 0 && (
        <View style={{ marginTop: 24, width: "100%" }}>
          <Text style={[styles.subtitle, { textAlign: "left", marginBottom: 12, color: "#f8fafc" }]}>
            Survey Quests
          </Text>
          <SurveyQuest
            serveyQuest={surveys}
            setIsServeyGoClicked={setIsServeyGoClicked}
            setQuestId={setQuestId}
            isAnswerIsCompleted={false}
            setIsAnswerIsCompleted={() => {}}
            setSurveyNudgesOverlay={setSurveyNudgesOverlay}
            SurveyNameGet={setSurveyName}
          />
        </View>
      )}

      {referrals.length > 0 && (
        <View style={{ marginTop: 24, width: "100%" }}>
          <Text style={[styles.subtitle, { textAlign: "left", marginBottom: 12, color: "#f8fafc" }]}>
            Referral Quests
          </Text>
          <ReferralsQuest email={PLAYER_EMAIL} referralQuest={referrals} />
        </View>
      )}

      {leaderboardData.length > 0 && myRowData && (
        <View style={{ marginTop: 24, width: "100%" }}>
          <Text style={[styles.subtitle, { textAlign: "left", marginBottom: 12, color: "#f8fafc" }]}>
            Leaderboard
          </Text>
          <Leaderboard email={PLAYER_EMAIL} myRowData={myRowData} leaderboardData={leaderboardData} />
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
            <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' }}>
              {isServeyGoClicked && (
                <SurveyQuestion
                  email={PLAYER_EMAIL}
                  onClose={() => setIsServeyGoClicked(false)}
                  setIsFinisedClickedServey={() => {}}
                  questId={questId}
                  setSurveyNudgesOverlay={setSurveyNudgesOverlay}
                  setSurveyQuestGoBtn={() => {}}
                  photoUrl={PHOTO_URL}
                  PlayerName={PLAYER_NAME}
                  surveyName={surveyName}
                  onSurveyComplete={() => setPlayerCardKey(prev => prev + 1)}
                />
              )}
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </Modal>

      <Modal
        transparent={true}
        visible={surveyNudgesOverlay}
        animationType="fade"
        onRequestClose={() => {
          setSurveyNudgesOverlay(false);
          setPlayerCardKey(prev => prev + 1);
        }}
      >
        <NdugesServeyQuestOverlay
          OnCloseServeyOverlay={() => {
            setSurveyNudgesOverlay(false);
            setPlayerCardKey(prev => prev + 1);
          }}
          isFromQuestion={true}
          questId={questId}
          email={PLAYER_EMAIL}
        />
      </Modal>
    </>
  );
};

// ─── Main App Content ─────────────────────────────────────────────────────────

const AppContent = () => {
  const [currentScreen, setCurrentScreen] = useState("home");
  const { width: windowWidth } = useWindowDimensions();
  const isCompact = windowWidth < 500;
  const authSession = { email: PLAYER_EMAIL, userName: PLAYER_NAME };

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
          contentInsetAdjustmentBehavior="automatic"
        >
          <View style={[styles.card, isCompact && styles.cardCompact]}>
            {currentScreen === "home" && (
              <>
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

                <Text style={styles.title}>Native Activations</Text>
                <Text style={styles.subtitle}>SDK Demo Without JWT</Text>

                <QuestSection onNavigate={setCurrentScreen} />
              </>
            )}
            {currentScreen === "quest1" && (
              <Quest1 authSession={authSession} onBack={() => setCurrentScreen("home")} />
            )}
            {currentScreen === "quest2" && (
              <Quest2 authSession={authSession} onBack={() => setCurrentScreen("home")} />
            )}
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
    paddingHorizontal: 12,
    paddingVertical: 32,
  },

  card: {
    width: "100%",
    minWidth: 0,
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
    paddingHorizontal: 16,
    paddingVertical: 24,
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

  sdkComponentContainer: {
    width: "100%",
    minWidth: 0,
    marginBottom: 20,
    borderRadius: 16,
    alignItems: "center",
  },
});
