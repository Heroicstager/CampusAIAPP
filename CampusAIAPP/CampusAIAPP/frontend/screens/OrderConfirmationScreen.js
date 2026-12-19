import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../utils/constants';

export default function OrderConfirmationScreen({ navigation, route }) {
  const order = route.params?.order || {};

  return (
    <View style={styles.container}>
      <View style={styles.iconWrap}>
        <Ionicons name="checkmark-circle" size={72} color={COLORS.success} />
      </View>
      <Text style={styles.title}>Order Placed Successfully!</Text>
      <Text style={styles.orderId}>Order ID: {order.orderId || '—'}</Text>
      <Text style={styles.total}>Total: ₹{order.total || 0}</Text>
      <Text style={styles.method}>
        Payment: {order.paymentMethod === 'COD' ? 'Cash on Delivery' : order.paymentMethod}
      </Text>
      <Text style={styles.note}>
        Thank you for shopping with CampusAIAPP. You will receive updates on your order status.
      </Text>

      <TouchableOpacity
        style={styles.btn}
        onPress={() => navigation.navigate('Orders')}
      >
        <Text style={styles.btnText}>View My Orders</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.btnOutline}
        onPress={() => navigation.navigate('Main')}
      >
        <Text style={styles.btnOutlineText}>Continue Shopping</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  iconWrap: { marginBottom: 20 },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
  },
  orderId: {
    fontSize: 15,
    color: COLORS.primary,
    fontWeight: '700',
    marginTop: 12,
  },
  total: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 8,
  },
  method: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  note: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 20,
  },
  btn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 28,
    width: '100%',
    alignItems: 'center',
  },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  btnOutline: {
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 12,
    width: '100%',
    alignItems: 'center',
  },
  btnOutlineText: { color: COLORS.primary, fontWeight: '700', fontSize: 15 },
});
