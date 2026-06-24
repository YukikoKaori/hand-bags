import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import { normalizeImageUrl } from '../utils/productMedia';

const { width } = Dimensions.get('window');
const cardWidth = (width - 48) / 2; // 16px padding on each side + 16px gap between cards

export const HandbagCard = ({
  handbag,
  onPress,
  isFavorite,
  onToggleFavorite,
  showFavoriteButton = true,
}) => {
  const imageUrl = useMemo(() => normalizeImageUrl(handbag), [handbag]);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [imageUrl]);

  const formatPercentOff = (percent) => {
    if (!percent) return null;
    const percentValue = Math.round(percent * 100);
    return `${percentValue}% OFF`;
  };

  const getGenderDisplay = () => {
    const isWomen = handbag.gender === true || handbag.gender === 1;
    return {
      icon: isWomen ? 'venus' : 'mars',
      label: isWomen ? 'Women' : 'Men',
    };
  };

  const genderInfo = getGenderDisplay();
  const percentOffText = formatPercentOff(handbag.percentOff);

  const handleFavoritePress = (e) => {
    e.stopPropagation();
    if (!onToggleFavorite) return;
    onToggleFavorite(handbag.id);
  };

  const handleImageError = () => {
    console.log('Handbag image failed:', imageUrl);
    setImageFailed(true);
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* Image Container */}
      <View style={styles.imageContainer}>
        {imageUrl && !imageFailed ? (
          <Image
            source={{ uri: imageUrl }}
            style={styles.image}
            resizeMode="cover"
            onError={handleImageError}
          />
        ) : (
          <View style={styles.imageFallback}>
            <FontAwesome name="image" size={34} color={COLORS.gray500} />
            <Text style={styles.imageFallbackText}>No image</Text>
          </View>
        )}

        {/* Percent Off Badge */}
        {percentOffText && (
          <View style={styles.badgeContainer}>
            <Text style={styles.badgeText}>{percentOffText}</Text>
          </View>
        )}

        {showFavoriteButton && (
          <TouchableOpacity
            style={styles.favoriteButton}
            onPress={handleFavoritePress}
            activeOpacity={0.8}
          >
            <FontAwesome
              name={isFavorite ? 'heart' : 'heart-o'}
              size={20}
              color={isFavorite ? COLORS.red : COLORS.white}
            />
          </TouchableOpacity>
        )}
      </View>

      {/* Info Container */}
      <View style={styles.infoContainer}>
        <Text style={styles.name} numberOfLines={2}>
          {handbag.handbagName}
        </Text>

        <Text style={styles.brand} numberOfLines={1}>
          {handbag.brand}
        </Text>

        {/* Gender */}
        <View style={styles.genderContainer}>
          <FontAwesome
            name={genderInfo.icon}
            size={12}
            color={COLORS.gray500}
          />
          <Text style={styles.genderText}>{genderInfo.label}</Text>
        </View>

        {/* Price */}
        <Text style={styles.price}>${Number(handbag.cost).toFixed(2)}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: cardWidth,
    backgroundColor: COLORS.white,
    borderRadius: 8,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    marginVertical: 8,
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: cardWidth,
    backgroundColor: COLORS.gray100,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageFallback: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.gray100,
  },
  imageFallbackText: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.gray500,
  },
  badgeContainer: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: COLORS.red,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '700',
  },
  favoriteButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoContainer: {
    padding: 10,
  },
  name: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.black,
    marginBottom: 4,
    lineHeight: 16,
  },
  brand: {
    fontSize: 11,
    color: COLORS.gray500,
    marginBottom: 6,
  },
  genderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  genderText: {
    fontSize: 11,
    color: COLORS.gray500,
    marginLeft: 4,
  },
  price: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
});
