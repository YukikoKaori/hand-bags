import React, { useContext, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { FontAwesome } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import { handbagService } from '../services/handbagService';
import { FavoriteContext } from '../context/FavoriteContext';
import { CurrentHandbagContext } from '../context/CurrentHandbagContext';
import { RatingStars } from '../components/RatingStars';
import { FeedbackSection } from '../components/FeedbackSection';
import { FloatingQuickMenu } from '../components/FloatingQuickMenu';
import { normalizeColors, normalizeImageUrl } from '../utils/productMedia';

const { width } = Dimensions.get('window');
const heroHeight = Math.min(Math.max(width * 0.92, 340), 420);

const isLightColor = (hex) => {
  const normalizedHex = String(hex || '').toLowerCase();
  return ['#ffffff', '#fff', '#f3e5ab', '#d8c3a5', '#dadada', '#d1d5db'].includes(
    normalizedHex
  );
};

export default function DetailScreen({ route, navigation }) {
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
  const [imageLoading, setImageLoading] = useState(true);
  const [imageFailed, setImageFailed] = useState(false);

  const imageUrl = useMemo(() => normalizeImageUrl(handbag), [handbag]);
  const colors = useMemo(() => normalizeColors(handbag), [handbag]);

  useEffect(() => {
    fetchDetail();
  }, [handbagId]);

  useEffect(() => {
    setImageLoading(Boolean(imageUrl));
    setImageFailed(false);
  }, [imageUrl]);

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
    setIsFav((current) => !current);
  };

  const handleImageLoad = () => {
    console.log('Detail image loaded:', imageUrl);
    setImageLoading(false);
  };

  const handleImageError = () => {
    console.log('Detail image failed:', imageUrl);
    setImageLoading(false);
    setImageFailed(true);
  };

  const formatPercentOff = (percent) => {
    if (!percent) return null;
    return `${Math.round(Number(percent) * 100)}%`;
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
    const sum = handbag.feedbacks.reduce((acc, fb) => acc + Number(fb.rating), 0);
    return sum / handbag.feedbacks.length;
  };

  const renderHeader = () => (
    <SafeAreaView style={styles.headerSafeArea} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.82}
        >
          <FontAwesome name="angle-left" size={26} color={COLORS.black} />
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Product Detail</Text>
        <View style={styles.headerSpacer} />
      </View>
    </SafeAreaView>
  );

  const renderDetailRow = (label, value) => (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <View style={styles.detailValueContainer}>{value}</View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        {renderHeader()}
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading product...</Text>
        </View>
      </View>
    );
  }

  if (error || !handbag) {
    return (
      <View style={styles.container}>
        {renderHeader()}
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>Error</Text>
          <Text style={styles.errorMessage}>{error || 'Product not found'}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchDetail}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const genderInfo = getGenderDisplay();
  const percentOffText = formatPercentOff(handbag.percentOff);
  const avgRating = calculateAverageRating();

  return (
    <View style={styles.container}>
      {renderHeader()}

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.imageCard}>
          {imageUrl && !imageFailed ? (
            <>
              <Image
                source={{ uri: imageUrl }}
                style={styles.image}
                resizeMode="cover"
                onLoad={handleImageLoad}
                onError={handleImageError}
              />
              {imageLoading && (
                <View style={styles.imageLoadingOverlay}>
                  <ActivityIndicator size="large" color={COLORS.primary} />
                </View>
              )}
            </>
          ) : (
            <View style={styles.imageFallback}>
              <FontAwesome name="image" size={42} color={COLORS.gray500} />
              <Text style={styles.imageFallbackText}>Image unavailable</Text>
            </View>
          )}

          {percentOffText && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>{percentOffText}</Text>
              <Text style={styles.discountSubText}>OFF</Text>
            </View>
          )}

          <TouchableOpacity
            style={styles.favoriteButton}
            onPress={handleToggleFavorite}
            activeOpacity={0.85}
          >
            <FontAwesome
              name={isFav ? 'heart' : 'heart-o'}
              size={25}
              color={isFav ? COLORS.red : COLORS.white}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.infoSection}>
          <Text style={styles.brand}>{handbag.brand}</Text>
          <Text style={styles.name}>{handbag.handbagName}</Text>

          {handbag.feedbacks && handbag.feedbacks.length > 0 && (
            <View style={styles.ratingContainer}>
              <RatingStars rating={avgRating} size={15} />
              <Text style={styles.ratingCount}>
                ({handbag.feedbacks.length} reviews)
              </Text>
            </View>
          )}

          <Text style={styles.price}>${Number(handbag.cost).toFixed(2)}</Text>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Product Information</Text>

          {renderDetailRow(
            'Category:',
            <Text style={styles.detailValue}>{handbag.category}</Text>
          )}

          {renderDetailRow(
            'Gender:',
            <View style={styles.genderValue}>
              <FontAwesome
                name={genderInfo.icon}
                size={16}
                color={COLORS.gray700}
              />
              <Text style={styles.genderLabel}>{genderInfo.label}</Text>
            </View>
          )}

          {renderDetailRow(
            'Colors:',
            colors.length > 0 ? (
              <View style={styles.colorsContainer}>
                {colors.map((color) => (
                  <View
                    key={`${color.label}-${color.hex}`}
                    style={[
                      styles.colorSwatch,
                      {
                        backgroundColor: color.hex,
                        borderColor: isLightColor(color.hex)
                          ? COLORS.gray300
                          : color.hex,
                      },
                    ]}
                  />
                ))}
              </View>
            ) : (
              <Text style={styles.detailValue}>Not specified</Text>
            )
          )}
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Customer Reviews</Text>
          <FeedbackSection feedbacks={handbag.feedbacks || []} />
        </View>
      </ScrollView>

      <FloatingQuickMenu />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  headerSafeArea: {
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  header: {
    height: 58,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  backButton: {
    minWidth: 88,
    height: 38,
    borderRadius: 19,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    backgroundColor: COLORS.gray100,
  },
  backText: {
    marginLeft: 7,
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.black,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.black,
  },
  headerSpacer: {
    minWidth: 88,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 190,
  },
  centerContainer: {
    flex: 1,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  imageCard: {
    position: 'relative',
    width: '100%',
    height: heroHeight,
    backgroundColor: COLORS.gray100,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageLoadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.gray100,
  },
  imageFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.gray100,
  },
  imageFallbackText: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.gray500,
  },
  discountBadge: {
    position: 'absolute',
    top: 14,
    left: 14,
    backgroundColor: COLORS.red,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  discountText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 20,
  },
  discountSubText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
    lineHeight: 13,
  },
  favoriteButton: {
    position: 'absolute',
    bottom: 14,
    right: 14,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoSection: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 14,
    backgroundColor: COLORS.white,
  },
  brand: {
    fontSize: 13,
    color: COLORS.gray500,
    marginBottom: 7,
    fontWeight: '600',
  },
  name: {
    fontSize: 23,
    fontWeight: '700',
    color: COLORS.black,
    marginBottom: 12,
    lineHeight: 30,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  ratingCount: {
    fontSize: 13,
    color: COLORS.gray500,
    marginLeft: 10,
  },
  price: {
    fontSize: 29,
    fontWeight: '800',
    color: COLORS.primary,
  },
  sectionCard: {
    marginHorizontal: 16,
    marginTop: 14,
    padding: 16,
    borderRadius: 8,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.black,
    marginBottom: 14,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  detailLabel: {
    width: 92,
    fontSize: 14,
    color: COLORS.gray700,
    fontWeight: '700',
  },
  detailValueContainer: {
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    color: COLORS.gray700,
    lineHeight: 20,
  },
  genderValue: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  genderLabel: {
    fontSize: 14,
    color: COLORS.gray700,
    marginLeft: 8,
  },
  colorsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  colorSwatch: {
    width: 30,
    height: 30,
    borderRadius: 15,
    marginRight: 10,
    marginBottom: 4,
    borderWidth: 1.5,
    elevation: 1,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: COLORS.gray700,
  },
  errorText: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
    color: COLORS.black,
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
    fontWeight: '700',
  },
});
