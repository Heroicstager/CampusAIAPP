import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getProductById } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import Loading from '../components/Loading';
import { COLORS } from '../utils/constants';

const { width } = Dimensions.get('window');

export default function ProductDetailScreen({ navigation, route }) {
  const { productId, askAI } = route.params || {};
  const { isAuthenticated } = useAuth();
  const { addItem } = useCart();
  const { isInWishlist, addItem: addWish, removeItem: removeWish } = useWishlist();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    load();
  }, [productId]);

  const load = async () => {
    try {
      const { data } = await getProductById(productId);
      setProduct(data);
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCart = async () => {
    if (!isAuthenticated) {
      navigation.navigate('Login');
      return;
    }
    setAdding(true);
    try {
      await addItem(product._id, qty);
      Alert.alert('Added', 'Product added to cart.');
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (!isAuthenticated) {
      navigation.navigate('Login');
      return;
    }
    setAdding(true);
    try {
      await addItem(product._id, qty);
      navigation.navigate('CartTab');
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setAdding(false);
    }
  };

  const toggleWish = async () => {
    if (!isAuthenticated) {
      navigation.navigate('Login');
      return;
    }
    try {
      if (isInWishlist(product._id)) await removeWish(product._id);
      else await addWish(product._id);
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  };

  const askAboutProduct = () => {
    navigation.navigate('AIChat', {
      initialMessage: `Tell me about ${product.name}. Is it suitable for my skin? How do I use it?`,
    });
  };

  if (loading) return <Loading />;
  if (!product) {
    return (
      <View style={styles.center}>
        <Text>Product not found</Text>
      </View>
    );
  }

  const discount =
    product.discount ||
    Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Image source={{ uri: product.image }} style={styles.image} resizeMode="cover" />
        <View style={styles.body}>
          <Text style={styles.brand}>{product.brand}</Text>
          <Text style={styles.name}>{product.name}</Text>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={16} color={COLORS.gold} />
            <Text style={styles.rating}>{product.rating?.toFixed(1)}</Text>
            <Text style={styles.reviews}>({product.reviewCount} reviews)</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.price}>₹{product.price}</Text>
            {product.originalPrice > product.price && (
              <>
                <Text style={styles.original}>₹{product.originalPrice}</Text>
                <View style={styles.discountBadge}>
                  <Text style={styles.discountText}>{discount}% OFF</Text>
                </View>
              </>
            )}
          </View>

          <Text style={styles.sectionLabel}>Description</Text>
          <Text style={styles.desc}>{product.description}</Text>

          {product.benefits?.length > 0 && (
            <>
              <Text style={styles.sectionLabel}>Benefits</Text>
              {product.benefits.map((b, i) => (
                <Text key={i} style={styles.bullet}>
                  • {b}
                </Text>
              ))}
            </>
          )}

          {product.ingredients?.length > 0 && (
            <>
              <Text style={styles.sectionLabel}>Ingredients</Text>
              <Text style={styles.desc}>{product.ingredients.join(', ')}</Text>
            </>
          )}

          {product.skinType?.length > 0 && (
            <>
              <Text style={styles.sectionLabel}>Suitable for</Text>
              <View style={styles.tags}>
                {product.skinType.map((s, i) => (
                  <View key={i} style={styles.tag}>
                    <Text style={styles.tagText}>{s}</Text>
                  </View>
                ))}
              </View>
            </>
          )}

          <Text style={styles.sectionLabel}>Stock</Text>
          <Text style={styles.stock}>
            {product.stock > 0 ? `In stock (${product.stock} available)` : 'Out of stock'}
          </Text>

          <View style={styles.qtyRow}>
            <Text style={styles.sectionLabel}>Quantity</Text>
            <View style={styles.qtyControls}>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => setQty(Math.max(1, qty - 1))}
              >
                <Ionicons name="remove" size={18} color={COLORS.text} />
              </TouchableOpacity>
              <Text style={styles.qtyValue}>{qty}</Text>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => setQty(qty + 1)}
              >
                <Ionicons name="add" size={18} color={COLORS.text} />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity style={styles.aiBtn} onPress={askAboutProduct}>
            <Ionicons name="sparkles" size={18} color={COLORS.aiPurple} />
            <Text style={styles.aiBtnText}>ASK AI ABOUT THIS PRODUCT</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.wishBtn} onPress={toggleWish}>
          <Ionicons
            name={isInWishlist(product._id) ? 'heart' : 'heart-outline'}
            size={24}
            color={COLORS.primary}
          />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.cartBtn, adding && { opacity: 0.7 }]}
          onPress={handleAddCart}
          disabled={adding || product.stock < 1}
        >
          {adding ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.cartBtnText}>ADD TO CART</Text>
          )}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.buyBtn}
          onPress={handleBuyNow}
          disabled={adding || product.stock < 1}
        >
          <Text style={styles.buyBtnText}>BUY NOW</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  image: { width, height: width * 0.9, backgroundColor: '#F5F0F2' },
  body: { padding: 20 },
  brand: {
    fontSize: 13,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 4,
  },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  rating: { fontSize: 14, fontWeight: '700', marginLeft: 4 },
  reviews: { fontSize: 13, color: COLORS.textMuted, marginLeft: 4 },
  priceRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12, gap: 10 },
  price: { fontSize: 24, fontWeight: '800', color: COLORS.primary },
  original: {
    fontSize: 16,
    color: COLORS.textMuted,
    textDecorationLine: 'line-through',
  },
  discountBadge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  discountText: { color: COLORS.primary, fontWeight: '700', fontSize: 12 },
  sectionLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 20,
    marginBottom: 6,
  },
  desc: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 21 },
  bullet: { fontSize: 14, color: COLORS.textSecondary, marginBottom: 4 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  tagText: { fontSize: 12, color: COLORS.primaryDark, fontWeight: '600' },
  stock: { fontSize: 14, color: COLORS.success },
  qtyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  qtyControls: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  qtyBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
  },
  qtyValue: { fontSize: 16, fontWeight: '700', minWidth: 24, textAlign: 'center' },
  aiBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 24,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.aiPurple,
    marginBottom: 20,
  },
  aiBtnText: {
    color: COLORS.aiPurple,
    fontWeight: '700',
    fontSize: 13,
    letterSpacing: 0.5,
  },
  footer: {
    flexDirection: 'row',
    padding: 12,
    paddingBottom: 24,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 10,
    alignItems: 'center',
  },
  wishBtn: {
    width: 48,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cartBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cartBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  buyBtn: {
    flex: 1,
    backgroundColor: COLORS.primaryDark,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  buyBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
