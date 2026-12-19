import React, { useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import ProductCard from '../components/ProductCard';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import Loading from '../components/Loading';
import { COLORS } from '../utils/constants';

export default function WishlistScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { isAuthenticated } = useAuth();
  const { products, loading, refreshWishlist, removeItem } = useWishlist();
  const { addItem } = useCart();

  useFocusEffect(
    useCallback(() => {
      if (isAuthenticated) refreshWishlist();
    }, [isAuthenticated])
  );

  if (!isAuthenticated) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <Ionicons name="heart-outline" size={56} color={COLORS.textMuted} />
        <Text style={styles.emptyTitle}>Your wishlist is empty</Text>
        <Text style={styles.emptySub}>Login to save products</Text>
        <TouchableOpacity
          style={styles.btn}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.btnText}>Login</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (loading && products.length === 0) return <Loading />;

  const moveToCart = async (product) => {
    try {
      await addItem(product._id, 1);
      await removeItem(product._id);
      Alert.alert('Moved', 'Product moved to cart.');
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      <Text style={styles.title}>Wishlist</Text>
      {products.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="heart-outline" size={56} color={COLORS.textMuted} />
          <Text style={styles.emptyTitle}>No items saved</Text>
          <TouchableOpacity
            style={styles.btn}
            onPress={() => navigation.navigate('HomeTab')}
          >
            <Text style={styles.btnText}>Browse Products</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item._id}
          numColumns={2}
          contentContainerStyle={styles.list}
          columnWrapperStyle={styles.row}
          renderItem={({ item }) => (
            <View>
              <ProductCard
                product={item}
                onPress={() =>
                  navigation.navigate('ProductDetail', { productId: item._id })
                }
                onWishlist={() => removeItem(item._id)}
                isWishlisted
              />
              <TouchableOpacity
                style={styles.moveBtn}
                onPress={() => moveToCart(item)}
              >
                <Text style={styles.moveText}>Move to Cart</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.text,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  emptyTitle: { fontSize: 17, fontWeight: '600', color: COLORS.text, marginTop: 12 },
  emptySub: { fontSize: 14, color: COLORS.textMuted, marginTop: 4 },
  btn: {
    marginTop: 20,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 12,
  },
  btnText: { color: '#fff', fontWeight: '700' },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
  row: { justifyContent: 'space-between' },
  moveBtn: {
    backgroundColor: COLORS.primaryLight,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: -8,
    marginBottom: 12,
  },
  moveText: { color: COLORS.primary, fontWeight: '700', fontSize: 12 },
});
