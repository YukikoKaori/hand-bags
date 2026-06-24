import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome, MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import { handbagService } from '../services/handbagService';
import { FavoriteContext } from '../context/FavoriteContext';
import { AIProductCard } from '../components/AIProductCard';

const suggestedQuestions = [
  'túi nào rẻ nhất',
  'túi nào đắt nhất',
  'có bao nhiêu brand',
  'liệt kê brand',
  'túi của Bvlgari',
  'túi của Fendi',
  'gợi ý túi cho nữ',
  'gợi ý túi cho nam',
  'túi màu đỏ',
  'túi giảm giá cao nhất',
];

const normalizeText = (text) => {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
};

const formatPrice = (cost) => `$${Number(cost).toFixed(2)}`;

const formatPercent = (percent) => `${Math.round(Number(percent || 0) * 100)}%`;

export default function AIScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const listRef = useRef(null);
  const { checkIsFavorite, toggleFavorite } = useContext(FavoriteContext);

  const [handbags, setHandbags] = useState([]);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'bot',
      text:
        'Hi, mình là Handbag AI. Bạn có thể hỏi: túi nào rẻ nhất, túi của Fendi, gợi ý túi cho nữ, hoặc túi giảm giá cao nhất.',
      products: [],
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchHandbags();
  }, []);

  const sortedByCostDesc = useMemo(() => {
    return [...handbags].sort((a, b) => Number(b.cost) - Number(a.cost));
  }, [handbags]);

  const fetchHandbags = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await handbagService.getHandbags();
      setHandbags(data);
    } catch (err) {
      setError(err.message || 'Failed to load handbags for AI chat');
    } finally {
      setLoading(false);
    }
  };

  const scrollToBottom = () => {
    requestAnimationFrame(() => {
      listRef.current?.scrollToEnd({ animated: true });
    });
  };

  const buildBrandAnswer = (question) => {
    const normalizedQuestion = normalizeText(question);
    const matchedBrand = handbags.find((item) =>
      normalizedQuestion.includes(normalizeText(item.brand))
    )?.brand;

    if (!matchedBrand) return null;

    const products = sortedByCostDesc.filter(
      (item) => normalizeText(item.brand) === normalizeText(matchedBrand)
    );

    if (products.length === 0) {
      return {
        text: `Mình chưa tìm thấy túi của brand ${matchedBrand}.`,
        products: [],
      };
    }

    return {
      text: `Mình tìm thấy ${products.length} túi của ${matchedBrand}, đã sắp xếp giá giảm dần.`,
      products,
    };
  };

  const isRedColor = (color) => {
    const normalizedColor = normalizeText(String(color));
    return (
      normalizedColor.includes('red') ||
      normalizedColor.includes('do') ||
      normalizedColor.includes('#ff0000') ||
      normalizedColor.includes('rgb(255,0,0)') ||
      normalizedColor.includes('rgb(255, 0, 0)')
    );
  };

  const getBotAnswer = (question) => {
    const normalizedQuestion = normalizeText(question);

    if (handbags.length === 0) {
      return {
        text: 'Mình chưa có dữ liệu handbag để trả lời. Bạn thử bấm Retry nhé.',
        products: [],
      };
    }

    if (normalizedQuestion.includes('re nhat')) {
      const cheapest = handbags.reduce((best, item) =>
        Number(item.cost) < Number(best.cost) ? item : best
      );

      return {
        text: `Túi rẻ nhất hiện tại là ${cheapest.handbagName} của ${cheapest.brand}, giá ${formatPrice(cheapest.cost)}.`,
        products: [cheapest],
      };
    }

    if (
      normalizedQuestion.includes('dat nhat') ||
      normalizedQuestion.includes('mac nhat')
    ) {
      const mostExpensive = handbags.reduce((best, item) =>
        Number(item.cost) > Number(best.cost) ? item : best
      );

      return {
        text: `Túi đắt nhất hiện tại là ${mostExpensive.handbagName} của ${mostExpensive.brand}, giá ${formatPrice(mostExpensive.cost)}.`,
        products: [mostExpensive],
      };
    }

    if (
      normalizedQuestion.includes('bao nhieu brand') ||
      normalizedQuestion.includes('co may brand')
    ) {
      const brands = [...new Set(handbags.map((item) => item.brand))].sort();

      return {
        text: `Hiện có ${brands.length} brand: ${brands.join(', ')}.`,
        products: [],
      };
    }

    if (
      normalizedQuestion.includes('liet ke brand') ||
      normalizedQuestion.includes('danh sach brand')
    ) {
      const brands = [...new Set(handbags.map((item) => item.brand))].sort();

      return {
        text: `Danh sách brand: ${brands.join(', ')}.`,
        products: [],
      };
    }

    const brandAnswer = buildBrandAnswer(question);
    if (brandAnswer) {
      return brandAnswer;
    }

    if (
      normalizedQuestion.includes('goi y') &&
      (normalizedQuestion.includes('nu') || normalizedQuestion.includes('women'))
    ) {
      const products = sortedByCostDesc
        .filter((item) => item.gender === true || item.gender === 1)
        .slice(0, 6);

      return {
        text: `Mình gợi ý ${products.length} túi dành cho nữ, ưu tiên các mẫu giá cao nổi bật trước.`,
        products,
      };
    }

    if (
      normalizedQuestion.includes('goi y') &&
      (normalizedQuestion.includes('nam') || normalizedQuestion.includes('men'))
    ) {
      const products = sortedByCostDesc
        .filter((item) => item.gender === false || item.gender === 0)
        .slice(0, 6);

      return {
        text: `Mình gợi ý ${products.length} túi dành cho nam, ưu tiên các mẫu giá cao nổi bật trước.`,
        products,
      };
    }

    if (
      normalizedQuestion.includes('mau do') ||
      normalizedQuestion.includes('color red') ||
      normalizedQuestion.includes('red bag')
    ) {
      const products = sortedByCostDesc.filter((item) =>
        Array.isArray(item.color) && item.color.some(isRedColor)
      );

      return {
        text:
          products.length > 0
            ? `Mình tìm thấy ${products.length} túi màu đỏ.`
            : 'Mình chưa tìm thấy túi màu đỏ trong dữ liệu hiện tại.',
        products,
      };
    }

    if (
      normalizedQuestion.includes('giam gia cao nhat') ||
      normalizedQuestion.includes('discount cao nhat') ||
      normalizedQuestion.includes('sale cao nhat')
    ) {
      const highestDiscount = handbags.reduce((best, item) =>
        Number(item.percentOff || 0) > Number(best.percentOff || 0)
          ? item
          : best
      );

      return {
        text: `${highestDiscount.handbagName} của ${highestDiscount.brand} đang có mức giảm giá cao nhất: ${formatPercent(highestDiscount.percentOff)} OFF.`,
        products: [highestDiscount],
      };
    }

    return {
      text:
        'Mình chưa hiểu câu hỏi này. Bạn thử hỏi theo ví dụ: "túi nào rẻ nhất", "túi của Bvlgari", "gợi ý túi cho nữ", "túi màu đỏ", hoặc "túi giảm giá cao nhất".',
      products: [],
    };
  };

  const handleSend = () => {
    const question = inputText.trim();
    if (!question) return;

    const userMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: question,
      products: [],
    };
    const answer = getBotAnswer(question);
    const botMessage = {
      id: `bot-${Date.now()}`,
      sender: 'bot',
      text: answer.text,
      products: answer.products || [],
    };

    setMessages((currentMessages) => [
      ...currentMessages,
      userMessage,
      botMessage,
    ]);
    setInputText('');
    scrollToBottom();
  };

  const handleQuestionChip = (question) => {
    setInputText(question);
  };

  const handleProductPress = (handbag) => {
    navigation.navigate('Detail', {
      handbagId: handbag.id,
      handbag,
    });
  };

  const handleToggleFavorite = (handbagId) => {
    const handbag = handbags.find((item) => item.id === handbagId);
    if (!handbag) return;
    toggleFavorite(handbag);
  };

  const renderProduct = (handbag) => (
    <AIProductCard
      key={handbag.id}
      handbag={handbag}
      isFavorite={checkIsFavorite(handbag.id)}
      onPress={() => handleProductPress(handbag)}
      onToggleFavorite={handleToggleFavorite}
    />
  );

  const renderMessage = ({ item }) => {
    const isUser = item.sender === 'user';

    return (
      <View
        style={[
          styles.messageRow,
          isUser ? styles.userMessageRow : styles.botMessageRow,
        ]}
      >
        {!isUser && (
          <View style={styles.botAvatar}>
            <MaterialCommunityIcons
              name="robot"
              size={18}
              color={COLORS.white}
            />
          </View>
        )}

        <View
          style={[
            styles.messageBubble,
            isUser ? styles.userBubble : styles.botBubble,
          ]}
        >
          <Text
            style={[
              styles.messageText,
              isUser ? styles.userMessageText : styles.botMessageText,
            ]}
          >
            {item.text}
          </Text>

          {item.products?.length > 0 && (
            <View style={styles.productsContainer}>
              {item.products.map(renderProduct)}
            </View>
          )}
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading handbag AI...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorTitle}>AI data error</Text>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={fetchHandbags}
          activeOpacity={0.85}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View>
          <Text style={styles.title}>Handbag AI</Text>
          <Text style={styles.subtitle}>
            Rule-based chatbot using {handbags.length} handbags
          </Text>
        </View>
        <View style={styles.headerIcon}>
          <MaterialCommunityIcons
            name="robot-happy"
            size={24}
            color={COLORS.white}
          />
        </View>
      </View>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={scrollToBottom}
      />

      <View style={styles.suggestionsWrapper}>
        <FlatList
          data={suggestedQuestions}
          keyExtractor={(item) => item}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.suggestionsContent}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.suggestionChip}
              onPress={() => handleQuestionChip(item)}
              activeOpacity={0.85}
            >
              <Text style={styles.suggestionText}>{item}</Text>
            </TouchableOpacity>
          )}
        />
      </View>

      <View style={[styles.inputContainer, { paddingBottom: insets.bottom + 8 }]}>
        <TextInput
          style={styles.input}
          placeholder="Ask about handbags..."
          placeholderTextColor={COLORS.gray500}
          value={inputText}
          onChangeText={setInputText}
          onSubmitEditing={handleSend}
          returnKeyType="send"
        />
        <TouchableOpacity
          style={[
            styles.sendButton,
            !inputText.trim() && styles.sendButtonDisabled,
          ]}
          onPress={handleSend}
          disabled={!inputText.trim()}
          activeOpacity={0.85}
        >
          <FontAwesome name="send" size={16} color={COLORS.white} />
          <Text style={styles.sendButtonText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  centerContainer: {
    flex: 1,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.black,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.gray500,
    marginTop: 2,
  },
  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  messagesContent: {
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 12,
  },
  messageRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  botMessageRow: {
    justifyContent: 'flex-start',
  },
  userMessageRow: {
    justifyContent: 'flex-end',
  },
  botAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    marginTop: 2,
  },
  messageBubble: {
    maxWidth: '84%',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  botBubble: {
    backgroundColor: COLORS.gray100,
  },
  userBubble: {
    backgroundColor: COLORS.primary,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
  botMessageText: {
    color: COLORS.gray700,
  },
  userMessageText: {
    color: COLORS.white,
    fontWeight: '600',
  },
  productsContainer: {
    marginTop: 4,
  },
  suggestionsWrapper: {
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
    backgroundColor: COLORS.white,
  },
  suggestionsContent: {
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  suggestionChip: {
    backgroundColor: COLORS.gray100,
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginRight: 8,
  },
  suggestionText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.gray700,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 8,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  input: {
    flex: 1,
    minHeight: 42,
    maxHeight: 90,
    backgroundColor: COLORS.gray100,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    color: COLORS.black,
    marginRight: 8,
  },
  sendButton: {
    height: 42,
    borderRadius: 8,
    paddingHorizontal: 13,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.45,
  },
  sendButtonText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 6,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: COLORS.gray700,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.black,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: COLORS.gray700,
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },
});
