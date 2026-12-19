import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../utils/constants';

const MENU = [
  { icon: 'receipt-outline', label: 'My Orders', screen: 'Orders' },
  { icon: 'heart-outline', label: 'Wishlist', screen: 'WishlistTab' },
  { icon: 'sparkles-outline', label: 'AI Beauty Assistant', screen: 'AITab' },
  { icon: 'information-circle-outline', label: 'About CampusAIAPP', action: 'about' },
];

export default function ProfileScreen({ navigation }) {
  const { user, isAuthenticated, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
          navigation.replace('Main');
        },
      },
    ]);
  };

  const showAbout = () => {
    Alert.alert(
      'About CampusAIAPP',
      'CampusAIAPP is an AI-powered beauty e-commerce app developed for the academic project "A Study of Adoption of Chatbots in Customer Services".\n\nThe CampusAI Beauty Assistant demonstrates how chatbots can improve customer service through product recommendations, beauty advice, and shopping assistance.'
    );
  };

  if (!isAuthenticated) {
    return (
      <View style={styles.center}>
        <Ionicons name="person-circle-outline" size={72} color={COLORS.textMuted} />
        <Text style={styles.guestTitle}>Welcome, Guest</Text>
        <Text style={styles.guestSub}>Login to access your profile</Text>
        <TouchableOpacity
          style={styles.loginBtn}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.loginBtnText}>Login / Sign Up</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {(user?.name || 'U').charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        {user?.mobile ? <Text style={styles.mobile}>{user.mobile}</Text> : null}
      </View>

      {MENU.map((item) => (
        <TouchableOpacity
          key={item.label}
          style={styles.menuItem}
          onPress={() => {
            if (item.action === 'about') showAbout();
            else if (item.screen === 'WishlistTab' || item.screen === 'AITab')
              navigation.navigate('Main', { screen: item.screen });
            else navigation.navigate(item.screen);
          }}
        >
          <Ionicons name={item.icon} size={22} color={COLORS.primary} />
          <Text style={styles.menuLabel}>{item.label}</Text>
          <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
        </TouchableOpacity>
      ))}

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={22} color={COLORS.error} />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  guestTitle: { fontSize: 18, fontWeight: '700', marginTop: 12 },
  guestSub: { fontSize: 14, color: COLORS.textMuted, marginTop: 4 },
  loginBtn: {
    marginTop: 20,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 12,
  },
  loginBtnText: { color: '#fff', fontWeight: '700' },
  header: {
    alignItems: 'center',
    paddingVertical: 28,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { fontSize: 28, fontWeight: '800', color: '#fff' },
  name: { fontSize: 20, fontWeight: '700', color: COLORS.text, marginTop: 12 },
  email: { fontSize: 14, color: COLORS.textSecondary, marginTop: 4 },
  mobile: { fontSize: 13, color: COLORS.textMuted, marginTop: 2 },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 14,
  },
  menuLabel: { flex: 1, fontSize: 15, fontWeight: '600', color: COLORS.text },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 32,
    marginBottom: 40,
    paddingVertical: 14,
  },
  logoutText: { fontSize: 15, fontWeight: '700', color: COLORS.error },
});
