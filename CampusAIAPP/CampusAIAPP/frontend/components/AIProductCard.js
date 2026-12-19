import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../utils/constants';

export default function AIProductCard({ product, onView, onAddToCart }) {
  if (!product) return null;

  return (
    <View style={styles.card}>
      <Image source={{ uri: product.image }} style={styles.image} resizeMode="cover" />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={styles.brand}>{product.brand}</Text>
        <View style={styles.row}>
          <Text style={styles.price}>₹{product.price}</Text>
          <View style={styles.rating}>
            <Ionicons name="star" size={12} color={COLORS.gold} />
            <Text style={styles.ratingText}>{product.rating?.toFixed(1)}</Text>
          </View>
        </View>
        <View style={styles.actions}>
          <TouchableOpacity style={styles.viewBtn} onPress={onView}>
            <Text style={styles.viewText}>VIEW</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cartBtn} onPress={onAddToCart}>
            <Ionicons name="cart-outline" size={14} color="#fff" />
            <Text style={styles.cartText}>ADD</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 14,
    overflow: 'hidden',
    marginVertical: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    width: 280,
  },
  image: {
    width: 90,
    height: 110,
    backgroundColor: '#F5F0F2',
  },
  info: {
    flex: 1,
    padding: 10,
    justifyContent: 'space-between',
  },
  name: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
  },
  brand: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  price: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.primary,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 12,
    marginLeft: 3,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    marginTop: 8,
    gap: 8,
  },
  viewBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 8,
    paddingVertical: 6,
    alignItems: 'center',
  },
  viewText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  cartBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  cartText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#fff',
  },
});
