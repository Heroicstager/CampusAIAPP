// CampusAIAPP API configuration

import { Platform } from 'react-native';
import Constants from 'expo-constants';

const getBaseUrl = () => {
  const explicit = process.env.EXPO_PUBLIC_API_URL;
  if (explicit) return explicit;

  if (Platform.OS === 'android') {
    // Android emulator -> host machine.
    if (Constants.isDevice === false) {
      return 'http://10.0.2.2:5000/api';
    }  

    // Physical Android device -> use Metro host when available.
    const hostUri =
      Constants.expoConfig?.hostUri ||
      Constants.manifest2?.extra?.expoGo?.debuggerHost;

    const host = hostUri?.split(':')[0];

    if (host) {
      return `http://${host}:5000/api`;
    }

    return 'http://127.0.0.1:5000/api';
  }

  if (Platform.OS === 'ios') {
    if (Constants.isDevice === false) {
      return 'http://localhost:5000/api';
    }

    const hostUri = Constants.expoConfig?.hostUri;
    const host = hostUri?.split(':')[0];

    if (host) {
      return `http://${host}:5000/api`;
    }

    return 'http://localhost:5000/api';
  }

  return 'http://localhost:5000/api';
};

export const API_BASE_URL = getBaseUrl();

export const COLORS = {
  primary: '#C2185B',
  primaryDark: '#880E4F',
  primaryLight: '#F8BBD9',
  accent: '#E91E63',
  background: '#FFF8F9',
  surface: '#FFFFFF',
  text: '#1A0A0F',
  textSecondary: '#6B5B5F',
  textMuted: '#9E8E92',
  border: '#F0E4E8',
  success: '#2E7D32',
  error: '#C62828',
  warning: '#F9A825',
  gold: '#D4A017',
  gradientStart: '#C2185B',
  gradientEnd: '#7B1FA2',
  aiPurple: '#7C4DFF',
  cardShadow: 'rgba(194, 24, 91, 0.08)',
};

export const CATEGORIES = [
  {
    name: 'Makeup',
    icon: 'color-palette',
    color: '#E91E63',
  },
  {
    name: 'Skincare',
    icon: 'water',
    color: '#00BCD4',
  },
  {
    name: 'Haircare',
    icon: 'cut',
    color: '#8D6E63',
  },
  {
    name: 'Fragrance',
    icon: 'flower',
    color: '#9C27B0',
  },
  {
    name: 'Bath & Body',
    icon: 'body',
    color: '#26A69A',
  },
  {
    name: 'Wellness',
    icon: 'leaf',
    color: '#66BB6A',
  },
];

// Expanded chatbot questions
export const SUGGESTED_QUESTIONS = [
  'Suggest a skincare routine for oily skin',
  'Suggest a skincare routine for dry skin',
  'What is good for sensitive skin?',
  'What is good for acne-prone skin?',
  'Best products under ₹500',
  'Best products under ₹1000',
  'Show me products under ₹300',
  'Recommend a sunscreen under ₹700',
  'Recommend a moisturizer for oily skin',
  'Recommend a moisturizer for dry skin',
  'Which serum is good for glowing skin?',
  'How should I use Vitamin C serum?',
  'How should I use niacinamide serum?',
  'What is good for dark spots?',
  'What is good for pigmentation?',
  'What is good for enlarged pores?',
  'Suggest products for sensitive skin',
  'Suggest a simple skincare routine',
  'Suggest a complete skincare routine',
  'Suggest a simple everyday makeup look',
  'Recommend a lipstick under ₹500',
  'Recommend a foundation for oily skin',
  'Best mascara for everyday use',
  'Suggest a complete makeup kit',
  'What is good for hair fall?',
  'What is good for frizzy hair?',
  'Recommend a shampoo for damaged hair',
  'Recommend a hair serum for frizz',
  'Suggest a haircare routine',
  'Suggest a perfume for everyday use',
  'Suggest a perfume for a date night',
  'Suggest a fragrance as a gift',
  'Suggest a beauty gift under ₹1000',
  'Do you offer cash on delivery?',
  'What payment methods are available?',
  'How can I track my order?',
  'What is your return policy?',
  'Can I cancel my order?',
  'How long does delivery take?',
  'Do you have any discounts?',
  'What are the current offers?',
  'Which products are best for beginners?',
];