import React from 'react';
import { View, StyleSheet } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';

export const RatingStars = ({ rating, size = 16, color = COLORS.primary }) => {
  const ratingValue = Math.round(rating * 2) / 2; // Round to nearest 0.5
  const fullStars = Math.floor(ratingValue);
  const hasHalfStar = ratingValue % 1 !== 0;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  return (
    <View style={styles.container}>
      {/* Full Stars */}
      {Array(fullStars)
        .fill(0)
        .map((_, i) => (
          <FontAwesome
            key={`full-${i}`}
            name="star"
            size={size}
            color={color}
            style={styles.star}
          />
        ))}

      {/* Half Star */}
      {hasHalfStar && (
        <FontAwesome
          name="star-half-o"
          size={size}
          color={color}
          style={styles.star}
        />
      )}

      {/* Empty Stars */}
      {Array(emptyStars)
        .fill(0)
        .map((_, i) => (
          <FontAwesome
            key={`empty-${i}`}
            name="star-o"
            size={size}
            color={COLORS.gray300}
            style={styles.star}
          />
        ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  star: {
    marginRight: 2,
  },
});
