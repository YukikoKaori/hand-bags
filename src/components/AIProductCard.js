import React, { useEffect, useState } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import { normalizeImageUrl } from '../utils/productMedia';

export const AIProductCard = ({
  handbag,
  isFavorite,
  onPress,
  onToggleFavorite,
}) => {
  const [imageFailed, setImageFailed] = useState(false);
  const imageUrl = normalizeImageUrl(handbag);
  const showImage = Boolean(imageUrl) && !imageFailed;
  const percentOff = handbag.percentOff
    ? `${Math.round(Number(handbag.percentOff) * 100)}% OFF`
    : null;

  useEffect(() => {
    setImageFailed(false);
  }, [imageUrl]);

  const handleFavoritePress = (event) => {
    event.stopPropagation();
    onToggleFavorite(handbag.id);
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.82}
    >
      <View style={styles.imageWrapper}>
        {showImage ? (
          <Image
            source={{ uri: imageUrl }}
            style={styles.image}
            resizeMode="contain"
            onError={() => {
              console.log('AI product image failed:', imageUrl);
              setImageFailed(true);
            }}
          />
        ) : (
          <View style={styles.fallbackImage}>
            <FontAwesome name="image" size={24} color={COLORS.gray500} />
          </View>
        )}
      </View>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={2}>
          {handbag.handbagName}
        </Text>
        <Text style={styles.brand} numberOfLines={1}>
          {handbag.brand}
        </Text>

        <View style={styles.metaRow}>
          <Text style={styles.price}>${Number(handbag.cost).toFixed(2)}</Text>
          {percentOff && <Text style={styles.discount}>{percentOff}</Text>}
        </View>
      </View>

      <TouchableOpacity
        style={styles.heartButton}
        onPress={handleFavoritePress}
        activeOpacity={0.8}
      >
        <FontAwesome
          name={isFavorite ? 'heart' : 'heart-o'}
          size={19}
          color={isFavorite ? COLORS.red : COLORS.gray500}
        />
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    marginTop: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 2,
  },
  imageWrapper: {
    width: 110,
    height: 110,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: COLORS.gray100,
  },
  image: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.gray100,
  },
  fallbackImage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.gray100,
  },
  info: {
    flex: 1,
    paddingLeft: 12,
    paddingRight: 4,
    paddingVertical: 4,
  },
  name: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.black,
    lineHeight: 19,
  },
  brand: {
    fontSize: 12,
    color: COLORS.gray500,
    marginTop: 5,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: 9,
  },
  price: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.primary,
    marginRight: 8,
  },
  discount: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.red,
    backgroundColor: '#FFF1F3',
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 10,
  },
  heartButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.gray100,
    marginLeft: 4,
  },
});
