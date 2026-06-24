import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { FontAwesome } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import { handbagService } from '../services/handbagService';
import { FavoriteContext } from '../context/FavoriteContext';
import { CurrentHandbagContext } from '../context/CurrentHandbagContext';
import { RatingStars } from '../components/RatingStars';
import { FeedbackSection } from '../components/FeedbackSection';

const { width } = Dimensions.get('window');
const imageHeight = (width * 4) / 3;

export default function DetailScreen({ route }) {
  const { checkIsFavorite, toggleFavorite } = useContext(FavoriteContext);
  const { setCurrentHandbag, clearCurrentHandbag } = useContext(
    CurrentHandbagContext
  );

  const handbagId = route.params?.handbagId;
  const fallbackHandbag = route.params?.handbag;
  const [handbag, setHandbag] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFav, setIsFav] = useState(false);

  useEffect(() => {
    fetchDetail();
  }, [handbagId]);

  useEffect(() => {
    if (handbag) {
      setIsFav(checkIsFavorite(handbag.id));
    }
  }, [handbag, checkIsFavorite]);

  useFocusEffect(
    React.useCallback(() => {
      if (handbag) {
        setCurrentHandbag(handbag);
      }

      return () => {
        clearCurrentHandbag();
      };
    }, [handbag, setCurrentHandbag, clearCurrentHandbag])
  );

  const fetchDetail = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await handbagService.getHandbagById(handbagId);
      setHandbag(data);
    } catch (err) {
      if (fallbackHandbag) {
        setHandbag(fallbackHandbag);
        setError(null);
        return;
      }

      setError(err.message || 'Failed to fetch product detail');
      console.error('Error fetching handbag detail:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFavorite = async () => {
    if (!handbag) return;
    await toggleFavorite(handbag);
    setIsFav(!isFav);
  };

  const formatPercentOff = (percent) => {
    if (!percent) return null;
    const percentValue = Math.round(percent * 100);
    return `${percentValue}%`;
  };

  const getGenderDisplay = () => {
    if (!handbag) return { icon: 'question', label: 'Unknown' };
    const isWomen = handbag.gender === true || handbag.gender === 1;
    return {
      icon: isWomen ? 'venus' : 'mars',
      label: isWomen ? 'Women' : 'Men',
    };
  };

  const calculateAverageRating = () => {
    if (!handbag?.feedbacks || handbag.feedbacks.length === 0) return 0;
    const sum = handbag.feedbacks.reduce((acc, fb) => acc + fb.rating, 0);
    return sum / handbag.feedbacks.length;
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading product...</Text>
      </View>
    );
  }

  if (error || !handbag) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Error</Text>
        <Text style={styles.errorMessage}>
          {error || 'Product not found'}
        </Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={fetchDetail}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const genderInfo = getGenderDisplay();
  const percentOffText = formatPercentOff(handbag.percentOff);
  const avgRating = calculateAverageRating();

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Product Image */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: handbag.uri }}
            style={styles.image}
            resizeMode="cover"
          />

          {/* Discount Badge */}
          {percentOffText && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>{percentOffText}</Text>
              <Text style={styles.discountSubText}>OFF</Text>
            </View>
          )}

          {/* Favorite Button */}
          <TouchableOpacity
            style={styles.favoriteButton}
            onPress={handleToggleFavorite}
            activeOpacity={0.8}
          >
            <FontAwesome
              name={isFav ? 'heart' : 'heart-o'}
              size={28}
              color={isFav ? COLORS.red : COLORS.white}
            />
          </TouchableOpacity>
        </View>

        {/* Product Info Section */}
        <View style={styles.infoSection}>
          {/* Brand */}
          <Text style={styles.brand}>{handbag.brand}</Text>

          {/* Name */}
          <Text style={styles.name}>{handbag.handbagName}</Text>

          {/* Rating */}
          {handbag.feedbacks && handbag.feedbacks.length > 0 && (
            <View style={styles.ratingContainer}>
              <RatingStars rating={avgRating} size={16} />
              <Text style={styles.ratingCount}>
                ({handbag.feedbacks.length} reviews)
              </Text>
            </View>
          )}

          {/* Price */}
          <View style={styles.priceContainer}>
            <Text style={styles.price}>${Number(handbag.cost).toFixed(2)}</Text>
          </View>

          {/* Divider */}
          <View style={styles.divider} />

          {/* Product Information */}
          <View style={styles.detailsContainer}>
            <Text style={styles.detailsTitle}>Product Information</Text>

            {/* Category */}
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Category:</Text>
              <Text style={styles.detailValue}>{handbag.category}</Text>
            </View>

            {/* Gender */}
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Gender:</Text>
              <View style={styles.genderValue}>
                <FontAwesome
                  name={genderInfo.icon}
                  size={14}
                  color={COLORS.gray700}
                />
                <Text style={styles.genderLabel}>{genderInfo.label}</Text>
              </View>
            </View>

            {/* Colors */}
            {handbag.color && handbag.color.length > 0 && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Colors:</Text>
                <View style={styles.colorsContainer}>
                  {handbag.color.map((color, index) => (
                    <View
                      key={index}
                      style={[
                        styles.colorBadge,
                        { backgroundColor: color },
                      ]}
                    />
                  ))}
                </View>
              </View>
            )}
          </View>

          {/* Divider */}
          <View style={styles.divider} />

          {/* Feedback Section */}
          {handbag.feedbacks && handbag.feedbacks.length > 0 && (
            <View style={styles.feedbackContainer}>
              <Text style={styles.feedbackTitle}>Customer Reviews</Text>
              <FeedbackSection feedbacks={handbag.feedbacks} />
            </View>
          )}
        </View>

        {/* Bottom Spacing */}
        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollView: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: imageHeight,
    backgroundColor: COLORS.gray100,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  discountBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: COLORS.red,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  discountText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 18,
  },
  discountSubText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '600',
    lineHeight: 12,
  },
  favoriteButton: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoSection: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  brand: {
    fontSize: 12,
    color: COLORS.gray500,
    marginBottom: 6,
    fontWeight: '500',
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.black,
    marginBottom: 12,
    lineHeight: 24,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  ratingCount: {
    fontSize: 12,
    color: COLORS.gray500,
    marginLeft: 8,
  },
  priceContainer: {
    marginBottom: 12,
  },
  price: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.primary,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.gray200,
    marginVertical: 16,
  },
  detailsContainer: {
    marginBottom: 16,
  },
  detailsTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.black,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 13,
    color: COLORS.gray700,
    fontWeight: '600',
    width: 80,
  },
  detailValue: {
    fontSize: 13,
    color: COLORS.gray700,
    flex: 1,
  },
  genderValue: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  genderLabel: {
    fontSize: 13,
    color: COLORS.gray700,
    marginLeft: 6,
  },
  colorsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    flexWrap: 'wrap',
  },
  colorBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: COLORS.gray300,
  },
  feedbackContainer: {
    marginTop: 12,
  },
  feedbackTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.black,
    marginBottom: 12,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: COLORS.gray700,
  },
  errorText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 14,
    color: COLORS.gray700,
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
  },
});
