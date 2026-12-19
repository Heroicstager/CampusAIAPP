import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS } from '../utils/constants';

export default function SplashScreen({ navigation }) {
  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        const seen = await AsyncStorage.getItem('onboarding_done');
        if (seen) {
          navigation.replace('Main');
        } else {
          navigation.replace('Onboarding');
        }
      } catch {
        navigation.replace('Onboarding');
      }
    }, 2000);
    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <LinearGradient
      colors={['#1A0A0F', '#4A0E2B', '#C2185B']}
      style={styles.container}
    >
      <Text style={styles.logo}>CampusAIAPP</Text>
      <Text style={styles.tagline}>BEAUTY • STYLE • AI</Text>
      <Text style={styles.sub}>AI-Powered Beauty Shopping</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    fontSize: 36,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 1,
  },
  tagline: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 8,
    letterSpacing: 3,
    fontWeight: '600',
  },
  sub: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 24,
  },
});
