import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { placeOrder } from '../services/api';
import { useCart } from '../context/CartContext';
import { COLORS } from '../utils/constants';

export default function CheckoutScreen({ navigation }) {
  const { subtotal, refreshCart } = useCart();
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [loading, setLoading] = useState(false);

  const delivery = subtotal >= 499 ? 0 : 49;
  const total = subtotal + delivery;

  const handlePlaceOrder = async () => {
    if (!fullName.trim() || !mobile.trim() || !address.trim() || !city.trim() || !pinCode.trim()) {
      Alert.alert('Error', 'Please fill all required fields.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await placeOrder({
        shippingAddress: {
          fullName: fullName.trim(),
          mobile: mobile.trim(),
          address: address.trim(),
          city: city.trim(),
          state: state.trim(),
          pinCode: pinCode.trim(),
        },
        paymentMethod,
      });
      await refreshCart();
      navigation.replace('OrderConfirmation', { order: data.order });
    } catch (e) {
      Alert.alert('Error', e.message || 'Failed to place order.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.section}>Shipping Address</Text>
      <TextInput
        style={styles.input}
        placeholder="Full Name *"
        placeholderTextColor={COLORS.textMuted}
        value={fullName}
        onChangeText={setFullName}
      />
      <TextInput
        style={styles.input}
        placeholder="Mobile Number *"
        placeholderTextColor={COLORS.textMuted}
        value={mobile}
        onChangeText={setMobile}
        keyboardType="phone-pad"
      />
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Address *"
        placeholderTextColor={COLORS.textMuted}
        value={address}
        onChangeText={setAddress}
        multiline
      />
      <TextInput
        style={styles.input}
        placeholder="City *"
        placeholderTextColor={COLORS.textMuted}
        value={city}
        onChangeText={setCity}
      />
      <TextInput
        style={styles.input}
        placeholder="State"
        placeholderTextColor={COLORS.textMuted}
        value={state}
        onChangeText={setState}
      />
      <TextInput
        style={styles.input}
        placeholder="PIN Code *"
        placeholderTextColor={COLORS.textMuted}
        value={pinCode}
        onChangeText={setPinCode}
        keyboardType="number-pad"
      />

      <Text style={styles.section}>Payment Method</Text>
      {['COD', 'UPI', 'Card'].map((method) => (
        <TouchableOpacity
          key={method}
          style={[styles.payOption, paymentMethod === method && styles.payActive]}
          onPress={() => setPaymentMethod(method)}
        >
          <View style={[styles.radio, paymentMethod === method && styles.radioActive]} />
          <Text style={styles.payLabel}>
            {method === 'COD' ? 'Cash on Delivery' : method}
          </Text>
        </TouchableOpacity>
      ))}

      <View style={styles.summary}>
        <View style={styles.row}>
          <Text style={styles.label}>Subtotal</Text>
          <Text style={styles.value}>₹{subtotal}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Delivery</Text>
          <Text style={styles.value}>{delivery === 0 ? 'FREE' : `₹${delivery}`}</Text>
        </View>
        <View style={[styles.row, styles.totalRow]}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>₹{total}</Text>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.placeBtn, loading && { opacity: 0.7 }]}
        onPress={handlePlaceOrder}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.placeText}>PLACE ORDER</Text>
        )}
      </TouchableOpacity>
      <Text style={styles.demoNote}>
        Demo checkout — no real payment is processed.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 40 },
  section: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 12,
    marginTop: 8,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.text,
    marginBottom: 12,
  },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  payOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
  },
  payActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight + '44' },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: COLORS.border,
    marginRight: 12,
  },
  radioActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary,
  },
  payLabel: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  summary: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  label: { fontSize: 14, color: COLORS.textSecondary },
  value: { fontSize: 14, fontWeight: '600' },
  totalRow: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  totalLabel: { fontSize: 16, fontWeight: '700' },
  totalValue: { fontSize: 18, fontWeight: '800', color: COLORS.primary },
  placeBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  placeText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  demoNote: {
    textAlign: 'center',
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 12,
  },
});
