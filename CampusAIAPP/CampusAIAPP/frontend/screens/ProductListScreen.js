import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ProductCard from '../components/ProductCard';
import Loading from '../components/Loading';
import { getProducts } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { COLORS } from '../utils/constants';

const SORT_OPTIONS = [
  { key: 'popularity', label: 'Popularity' },
  { key: 'price_asc', label: 'Price: Low to High' },
  { key: 'price_desc', label: 'Price: High to Low' },
  { key: 'rating', label: 'Rating' },
  { key: 'newest', label: 'Newest' },
];

export default function ProductListScreen({ navigation, route }) {
  const { category, title, search } = route.params || {};
  const { isAuthenticated } = useAuth();
  const { isInWishlist, addItem, removeItem } = useWishlist();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState('popularity');
  const [showSort, setShowSort] = useState(false);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minRating, setMinRating] = useState('');

  useEffect(() => {
    navigation.setOptions({ title: title || category || 'Products' });
  }, [title, category]);

  useEffect(() => {
    load();
  }, [category, search, sort]);

  const load = async () => {
    setLoading(true);
    try {
      const params = { sort, limit: 50 };
      if (category) params.category = category;
      if (search) params.search = search;
      if (minPrice) params.minPrice = minPrice;
      if (maxPrice) params.maxPrice = maxPrice;
      if (minRating) params.minRating = minRating;
      const { data } = await getProducts(params);
      setProducts(data.products || []);
    } catch (e) {
      console.log(e.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleWish = async (product) => {
    if (!isAuthenticated) {
      navigation.navigate('Login');
      return;
    }
    try {
      if (isInWishlist(product._id)) await removeItem(product._id);
      else await addItem(product._id);
    } catch (e) {}
  };

  if (loading) return <Loading />;

  return (
    <View style={styles.container}>
      <View style={styles.toolbar}>
        <TouchableOpacity style={styles.toolBtn} onPress={() => setShowSort(true)}>
          <Ionicons name="swap-vertical" size={18} color={COLORS.text} />
          <Text style={styles.toolText}>Sort</Text>
        </TouchableOpacity>
        <Text style={styles.count}>{products.length} products</Text>
      </View>

      {products.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="search-outline" size={48} color={COLORS.textMuted} />
          <Text style={styles.emptyText}>No products found</Text>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item._id}
          numColumns={2}
          contentContainerStyle={styles.list}
          columnWrapperStyle={styles.row}
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              onPress={() =>
                navigation.navigate('ProductDetail', { productId: item._id })
              }
              onWishlist={() => toggleWish(item)}
              isWishlisted={isInWishlist(item._id)}
            />
          )}
        />
      )}

      <Modal visible={showSort} transparent animationType="slide">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowSort(false)}
        >
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Sort by</Text>
            {SORT_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.key}
                style={styles.modalOption}
                onPress={() => {
                  setSort(opt.key);
                  setShowSort(false);
                }}
              >
                <Text
                  style={[
                    styles.modalOptionText,
                    sort === opt.key && styles.modalOptionActive,
                  ]}
                >
                  {opt.label}
                </Text>
                {sort === opt.key && (
                  <Ionicons name="checkmark" size={20} color={COLORS.primary} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  toolBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  toolText: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  count: { fontSize: 13, color: COLORS.textMuted },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
  row: { justifyContent: 'space-between' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { marginTop: 12, color: COLORS.textMuted, fontSize: 15 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 40,
  },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 16 },
  modalOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalOptionText: { fontSize: 15, color: COLORS.text },
  modalOptionActive: { color: COLORS.primary, fontWeight: '700' },
});
