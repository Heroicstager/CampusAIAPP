import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import AIProductCard from '../components/AIProductCard';
import { sendChatMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { COLORS, SUGGESTED_QUESTIONS, API_BASE_URL } from '../utils/constants';

export default function AIChatScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { isAuthenticated } = useAuth();
  const { addItem } = useCart();
  const listRef = useRef(null);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        "Hi! I'm CampusAI Beauty Assistant ✨\n\nI can help with product recommendations, skincare routines, makeup tips, and shopping advice using our real product catalog.\n\nHow can I help you today?",
      products: [],
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const initialSentRef = useRef(false);

  useEffect(() => {
    const initial = route.params?.initialMessage;
    if (initial && !initialSentRef.current) {
      initialSentRef.current = true;
      setInput(initial);
      const timer = setTimeout(() => sendMessage(initial), 450);
      return () => clearTimeout(timer);
    }
  }, [route.params?.initialMessage]);

  const sendMessage = async (text) => {
    const msg = (text || input).trim();
    if (!msg || sending) return;

    const userMsg = {
      id: Date.now().toString(),
      role: 'user',
      content: msg,
      products: [],
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const history = messages
        .filter((m) => m.id !== 'welcome')
        .map((m) => ({ role: m.role, content: m.content }));

      const { data } = await sendChatMessage(msg, history);

      const aiMsg = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.reply || 'Sorry, I could not respond.',
        products: data.products || [],
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content:
            'I could not reach the AI service right now. I can still help using the CampusAI product catalog. Please try your question again.',
          products: [],
        },
      ]);
    } finally {
      setSending(false);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  const clearChat = () => {
    Alert.alert('Clear conversation?', 'This will remove all messages.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: () =>
          setMessages([
            {
              id: 'welcome',
              role: 'assistant',
              content:
                "Hi! I'm CampusAI Beauty Assistant ✨\n\nHow can I help you today?",
              products: [],
            },
          ]),
      },
    ]);
  };

  const handleAddToCart = async (product) => {
    if (!isAuthenticated) {
      navigation.navigate('Login');
      return;
    }
    try {
      await addItem(product._id, 1);
      Alert.alert('Added', `${product.name} added to cart.`);
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  };

  const renderMessage = ({ item }) => {
    const isUser = item.role === 'user';
    return (
      <View style={[styles.msgWrap, isUser ? styles.userWrap : styles.aiWrap]}>
        {!isUser && (
          <LinearGradient
            colors={[COLORS.aiPurple, COLORS.primary]}
            style={styles.avatar}
          >
            <Ionicons name="sparkles" size={14} color="#fff" />
          </LinearGradient>
        )}
        <View style={[styles.bubble, isUser ? styles.userBubble : styles.aiBubble]}>
          <Text style={[styles.msgText, isUser && styles.userText]}>
            {item.content}
          </Text>
          {item.products?.length > 0 && (
            <View style={styles.productCards}>
              {item.products.map((p) => (
                <AIProductCard
                  key={p._id}
                  product={p}
                  onView={() =>
                    navigation.navigate('ProductDetail', { productId: p._id })
                  }
                  onAddToCart={() => handleAddToCart(p)}
                />
              ))}
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: route.name === 'AITab' ? insets.top : 0 }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {route.name === 'AITab' && (
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <LinearGradient
              colors={[COLORS.aiPurple, COLORS.primary]}
              style={styles.headerAvatar}
            >
              <Ionicons name="sparkles" size={18} color="#fff" />
            </LinearGradient>
            <View>
              <Text style={styles.headerTitle}>CampusAI</Text>
              <Text style={styles.headerSub}>Beauty Assistant</Text>
            </View>
          </View>
          <TouchableOpacity onPress={clearChat} style={styles.clearBtn}>
            <Ionicons name="trash-outline" size={20} color={COLORS.textMuted} />
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.list}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        ListFooterComponent={
          sending ? (
            <View style={styles.typing}>
              <ActivityIndicator size="small" color={COLORS.aiPurple} />
              <Text style={styles.typingText}>CampusAI is thinking...</Text>
            </View>
          ) : null
        }
      />

      {messages.length <= 2 && (
        <View style={styles.suggestions}>
          <Text style={styles.suggestLabel}>Try asking:</Text>
          <FlatList
            horizontal
            data={SUGGESTED_QUESTIONS}
            keyExtractor={(item) => item}
            showsHorizontalScrollIndicator={false}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.chip}
                onPress={() => sendMessage(item)}
              >
                <Text style={styles.chipText}>{item}</Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}

      <View style={[styles.inputBar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
        <TextInput
          style={styles.input}
          placeholder="Ask about skincare, makeup, products..."
          placeholderTextColor={COLORS.textMuted}
          value={input}
          onChangeText={setInput}
          multiline
          maxLength={1000}
          editable={!sending}
        />
        <TouchableOpacity
          style={[styles.sendBtn, (!input.trim() || sending) && styles.sendDisabled]}
          onPress={() => sendMessage()}
          disabled={!input.trim() || sending}
        >
          <Ionicons name="send" size={20} color="#fff" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  headerSub: { fontSize: 11, color: COLORS.textMuted },
  clearBtn: { padding: 8 },
  list: { padding: 16, paddingBottom: 8 },
  msgWrap: { flexDirection: 'row', marginBottom: 14, maxWidth: '92%' },
  userWrap: { alignSelf: 'flex-end' },
  aiWrap: { alignSelf: 'flex-start' },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    marginTop: 4,
  },
  bubble: {
    borderRadius: 16,
    padding: 12,
    maxWidth: '100%',
  },
  userBubble: {
    backgroundColor: COLORS.primary,
    borderBottomRightRadius: 4,
  },
  aiBubble: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderBottomLeftRadius: 4,
  },
  msgText: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.text,
  },
  userText: { color: '#fff' },
  productCards: { marginTop: 10 },
  typing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  typingText: { fontSize: 13, color: COLORS.textMuted },
  suggestions: { paddingHorizontal: 16, paddingBottom: 8 },
  suggestLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: 8,
    fontWeight: '600',
  },
  chip: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 8,
  },
  chipText: { fontSize: 12, color: COLORS.text, fontWeight: '500' },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingTop: 8,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    color: COLORS.text,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.aiPurple,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendDisabled: { opacity: 0.5 },
});
