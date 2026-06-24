import React from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';

export const AIProductCard = ({
  handbag,
  isFavorite,
  onPress,
  onToggleFavorite,
}) => {
  const percentOff = handbag.percentOff
    ? `${Math.round(Number(handbag.percentOff) * 100)}% OFF`
    : null;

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
      <Image
        source={{ uri: handbag.uri }}
        style={styles.image}
        resizeMode="cover"
      />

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
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 8,
    marginTop: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  image: {
    width: 82,
    height: 92,
    backgroundColor: COLORS.gray100,
  },
  info: {
    flex: 1,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  name: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.black,
    lineHeight: 17,
  },
  brand: {
    fontSize: 12,
    color: COLORS.gray500,
    marginTop: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  price: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
    marginRight: 8,
  },
  discount: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.red,
  },
  heartButton: {
    width: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
