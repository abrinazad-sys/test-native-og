import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, TextInput, View, StatusBar, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeReactSdkProvider, PlayerCard, PlayerProvider } from 'native-activations';
import { NavigationContainer } from "@react-navigation/native";

const AppContent = () => {
  const [name, setName] = useState('');
  
  const Token = "0ee243ae-b951-444d-9b68-978f004be54e"; 
  const email = "abrin.azad@bedatasolutions.com"; 
  const PhotoUrl = 'https://t3.ftcdn.net/jpg/03/62/62/38/240_F_362623835_hWuknRs6ba51XU1Hd19QrSmzmv3bGVGo.jpg';

  const [playerCardKey, setPlayerCardKey] = useState(0);

  useEffect(() => {
    setPlayerCardKey((prevKey) => prevKey + 1);
  }, []);

  return (
    <NativeReactSdkProvider token={Token}>
      <View style={styles.mainContainer}>
        <StatusBar barStyle="light-content" />
        <LinearGradient
          colors={['#0f172a', '#1e293b', '#334155']}
          style={styles.background}
        />
        
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <View style={styles.card}>
              <Text style={styles.title}>Welcome</Text>
              <Text style={styles.subtitle}>Native Activations SDK Integrated</Text>
              
              <View style={styles.sdkComponentContainer}>
                <PlayerProvider>
                  <PlayerCard 
                    key={playerCardKey}
                    Name="nishad"
                    email={email} 
                    PhotoUrl={PhotoUrl}
                  />
                </PlayerProvider>
              </View>

              <View style={styles.divider} />

              <TextInput
                style={styles.input}
                placeholder="Type your name..."
                placeholderTextColor="#94a3b8"
                onChangeText={text => setName(text)}
                value={name}
                selectionColor="#6366f1"
              />
              
              <View style={styles.resultContainer}>
                <Text style={styles.resultText}>
                  {name ? (
                    <>
                      This is a test duh, <Text style={styles.highlight}>{name}</Text>!
                    </>
                  ) : (
                    'Your greeting will appear here'
                  )}
                </Text>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </NativeReactSdkProvider>
  );
};

export default function App() {
  return (
    <NavigationContainer>
      <AppContent />
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
  },
  background: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    paddingVertical: 50,
  },
  card: {
    width: '100%',
    maxWidth: 450,
    backgroundColor: 'rgba(30, 41, 59, 0.7)',
    borderRadius: 24,
    padding: 32,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 12,
    },
    shadowOpacity: 0.58,
    shadowRadius: 16.00,
    elevation: 24,
  },
  sdkComponentContainer: {
    width: '100%',
    marginBottom: 20,
    borderRadius: 16,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    width: '100%',
    marginVertical: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#f8fafc',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#94a3b8',
    marginBottom: 24,
    textAlign: 'center',
  },
  input: {
    height: 56,
    width: '100%',
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    paddingHorizontal: 20,
    marginBottom: 24,
    borderRadius: 16,
    fontSize: 16,
    color: '#f8fafc',
  },
  resultContainer: {
    padding: 20,
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.2)',
  },
  resultText: {
    fontSize: 18,
    color: '#e2e8f0',
    textAlign: 'center',
    lineHeight: 28,
  },
  highlight: {
    fontWeight: 'bold',
    color: '#818cf8',
  },
});
