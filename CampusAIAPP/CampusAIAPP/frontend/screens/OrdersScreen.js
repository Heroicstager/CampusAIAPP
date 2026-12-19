import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Image,
  TouchableOpacity,
} from 'react-native';
import { getOrders } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Loading from '../components/Loading';
import { COLORS } from '../utils/constants';

export default function OrdersScreen({ navigation }) {
  const { isAuthenticated } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAuthenticated) load();
    else setLoading(false);
  }, [isAuthenticated]);

  const load = async () => {
    try {
      const { data } = await getOrders();
      setOrders(data.orders || []);
    } catch (e) {
      console.log(e.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <View style={styles.center}>
        <Text style={styles.empty}>Please login to view orders</Text>
        <TouchableOpacity
          style={styles.btn}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.btnText}>Login</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (loading) return <Loading />;

  if (orders.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.empty}>No orders yet</Text>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      data={orders}
      keyExtractor={(item) => item._id}
      contentContainerStyle={{ padding: 16 }}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.orderId}>{item.orderId}</Text>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>{item.status}</Text>
            </View>
          </View>
          <Text style={styles.date}>
            {new Date(item.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </Text>
          {item.items?.slice(0, 2).map((oi, i) => (
            <View key={i} style={styles.itemRow}>
              {oi.image && (
                <Image source={{ uri: oi.image }} style={styles.thumb} />
              )}
              <View style={{ flex: 1 }}>
                <Text style={styles.itemName} numberOfLines={1}>
                  {oi.name}
                </Text>
                <Text style={styles.itemMeta}>
                  Qty: {oi.quantity} × ₹{oi.price}
                </Text>
              </View>
            </View>
          ))}
          {item.items?.length > 2 && (
            <Text style={styles.more}>+{item.items.length - 2} more items</Text>
          )}
          <Text style={styles.total}>Total: ₹{item.total}</Text>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  empty: { fontSize: 16, color: COLORS.textMuted },
  btn: {
    marginTop: 16,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  btnText: { color: '#fff', fontWeight: '700' },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderId: { fontSize: 14, fontWeight: '700', color: COLORS.primary },
  statusBadge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: { fontSize: 11, fontWeight: '700', color: COLORS.primaryDark },
  date: { fontSize: 12, color: COLORS.textMuted, marginTop: 4, marginBottom: 10 },
  itemRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 10 },
  thumb: { width: 40, height: 40, borderRadius: 8, backgroundColor: '#F5F0F2' },
  itemName: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  itemMeta: { fontSize: 12, color: COLORS.textMuted },
  more: { fontSize: 12, color: COLORS.textMuted, marginBottom: 6 },
  total: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginTop: 4 },
});
