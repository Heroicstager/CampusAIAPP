import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  RefreshControl,
  Dimensions,
  FlatList,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import ProductCard from '../components/ProductCard';
import FloatingAIButton from '../components/FloatingAIButton';
import Loading from '../components/Loading';
import { getProducts } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { COLORS, CATEGORIES } from '../utils/constants';

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { isAuthenticated, user } = useAuth();
  const { itemCount, refreshCart } = useCart();
  const { count: wishCount, refreshWishlist, isInWishlist, addItem, removeItem } = useWishlist();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const { data } = await getProducts({ limit: 30, sort: 'popularity' });
      setProducts(data.products || []);
    } catch (e) {
      console.log('Home load error', e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (isAuthenticated) {
        refreshCart();
        refreshWishlist();
      }
    }, [isAuthenticated])
  );

  const onRefresh = () => {
    setRefreshing(true);
    load();
  };

  const toggleWish = async (product) => {
    if (!isAuthenticated) {
      navigation.navigate('Login');
      return;
    }
    try {
      if (isInWishlist(product._id)) {
        await removeItem(product._id);
      } else {
        await addItem(product._id);
      }
    } catch (e) {
      // ignore
    }
  };

  const trending = products.slice(0, 6);
  const bestsellers = [...products].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 6);
  const aiPicks = products.filter((p) => p.rating >= 4.5).slice(0, 6);
  const newArrivals = [...products].reverse().slice(0, 6);
  const offers = products.filter((p) => p.discount >= 25).slice(0, 6);

  if (loading) return <Loading message="Loading beauty picks..." />;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>CampusAIAPP</Text>
          <Text style={styles.tagline}>BEAUTY • STYLE • AI</Text>
        </View>
        <View style={styles.headerIcons}>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => navigation.navigate('Profile')}
          >
            <Ionicons name="person-outline" size={22} color={COLORS.text} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => navigation.navigate('WishlistTab')}
          >
            <Ionicons name="heart-outline" size={22} color={COLORS.text} />
            {wishCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{wishCount}</Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => navigation.navigate('CartTab')}
          >
            <Ionicons name="cart-outline" size={22} color={COLORS.text} />
            {itemCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{itemCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Search */}
      <TouchableOpacity
        style={styles.searchBar}
        onPress={() => navigation.navigate('Search')}
        activeOpacity={0.8}
      >
        <Ionicons name="search" size={18} color={COLORS.textMuted} />
        <Text style={styles.searchPlaceholder}>Search products, brands, concerns...</Text>
      </TouchableOpacity>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
        }
      >
        {/* Hero */}
        <LinearGradient
          colors={[COLORS.gradientStart, COLORS.gradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <Text style={styles.heroTitle}>BEAUTY REDEFINED</Text>
          <Text style={styles.heroSub}>
            Discover products. Get AI-powered beauty advice.
          </Text>
          <View style={styles.heroBtns}>
            <TouchableOpacity
              style={styles.heroBtnPrimary}
              onPress={() => navigation.navigate('ProductList', { title: 'All Products' })}
            >
              <Text style={styles.heroBtnPrimaryText}>SHOP NOW</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.heroBtnSecondary}
              onPress={() => navigation.navigate('AITab')}
            >
              <Ionicons name="sparkles" size={16} color="#fff" />
              <Text style={styles.heroBtnSecondaryText}>ASK AI</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Promo banners */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.banners}>
          <TouchableOpacity
            style={[styles.banner, { backgroundColor: '#FCE4EC' }]}
            onPress={() => navigation.navigate('ProductList', { category: 'Skincare', title: 'Glow Essentials' })}
          >
            <Text style={styles.bannerTitle}>Glow Essentials</Text>
            <Text style={styles.bannerSub}>Up to 40% OFF</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.banner, { backgroundColor: '#E8EAF6' }]}
            onPress={() => navigation.navigate('AITab')}
          >
            <Text style={styles.bannerTitle}>AI Beauty Picks</Text>
            <Text style={styles.bannerSub}>Personalized for you</Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Categories */}
        <Text style={styles.sectionTitle}>Categories</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catRow}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.name}
              style={styles.catCard}
              onPress={() =>
                navigation.navigate('ProductList', { category: cat.name, title: cat.name })
              }
            >
              <View style={[styles.catIcon, { backgroundColor: cat.color + '22' }]}>
                <Ionicons name={cat.icon} size={24} color={cat.color} />
              </View>
              <Text style={styles.catName}>{cat.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Sections */}
        {renderSection('Trending Now', trending, navigation, isInWishlist, toggleWish)}
        {renderSection('Bestsellers', bestsellers, navigation, isInWishlist, toggleWish)}
        {renderSection('AI Picks For You', aiPicks, navigation, isInWishlist, toggleWish)}
        {renderSection('New Arrivals', newArrivals, navigation, isInWishlist, toggleWish)}
        {renderSection('Offers', offers, navigation, isInWishlist, toggleWish)}

        {/* About */}
        <View style={styles.about}>
          <Text style={styles.aboutTitle}>About CampusAIAPP</Text>
          <Text style={styles.aboutText}>
            CampusAIAPP demonstrates AI-assisted customer service in e-commerce for the academic project
            "A Study of Adoption of Chatbots in Customer Services". Chat with CampusAI for product
            recommendations, routines, and shopping help.
          </Text>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      <FloatingAIButton onPress={() => navigation.navigate('AITab')} />
    </View>
  );
}

function renderSection(title, items, navigation, isInWishlist, toggleWish) {
  if (!items?.length) return null;
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('ProductList', { title })}
        >
          <Text style={styles.seeAll}>See all</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={items}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ paddingHorizontal: 16 }}
        renderItem={({ item }) => (
          <View style={{ marginRight: 12, width: (width - 48) / 2 }}>
            <ProductCard
              product={item}
              onPress={() => navigation.navigate('ProductDetail', { productId: item._id })}
              onWishlist={() => toggleWish(item)}
              isWishlisted={isInWishlist(item._id)}
            />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  brand: { fontSize: 20, fontWeight: '800', color: COLORS.primary },
  tagline: { fontSize: 9, letterSpacing: 1.5, color: COLORS.textMuted, fontWeight: '600' },
  headerIcons: { flexDirection: 'row', gap: 4 },
  iconBtn: { padding: 8, position: 'relative' },
  badge: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    minWidth: 14,
    height: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: { color: '#fff', fontSize: 8, fontWeight: '700' },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  searchPlaceholder: { color: COLORS.textMuted, fontSize: 14 },
  hero: {
    marginHorizontal: 16,
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
  },
  heroTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 1,
  },
  heroSub: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 8,
    marginBottom: 20,
  },
  heroBtns: { flexDirection: 'row', gap: 12 },
  heroBtnPrimary: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  heroBtnPrimaryText: { color: COLORS.primary, fontWeight: '800', fontSize: 13 },
  heroBtnSecondary: {
    borderWidth: 1.5,
    borderColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroBtnSecondaryText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  banners: { paddingLeft: 16, marginBottom: 8 },
  banner: {
    width: width * 0.65,
    padding: 18,
    borderRadius: 14,
    marginRight: 12,
  },
  bannerTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  bannerSub: { fontSize: 13, color: COLORS.primary, marginTop: 4, fontWeight: '600' },
  section: { marginTop: 8 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    paddingHorizontal: 16,
    marginBottom: 10,
    marginTop: 8,
  },
  seeAll: { color: COLORS.primary, fontWeight: '600', fontSize: 13 },
  catRow: { paddingHorizontal: 16, gap: 12, paddingBottom: 8 },
  catCard: { alignItems: 'center', width: 72 },
  catIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  catName: { fontSize: 11, color: COLORS.text, fontWeight: '600', textAlign: 'center' },
  about: {
    margin: 16,
    padding: 16,
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  aboutTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  aboutText: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 20 },
});
