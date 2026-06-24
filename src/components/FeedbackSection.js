import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { RatingStars } from './RatingStars';
import { COLORS } from '../constants/colors';

export const FeedbackSection = ({ feedbacks = [] }) => {
  const [selectedRating, setSelectedRating] = useState('All');

  // Count feedbacks by rating
  const ratingCounts = useMemo(() => {
    const counts = { All: feedbacks.length, 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    feedbacks.forEach((fb) => {
      const rating = Math.round(fb.rating);
      if (rating >= 1 && rating <= 5) {
        counts[rating]++;
      }
    });
    return counts;
  }, [feedbacks]);

  // Filter feedbacks
  const filteredFeedbacks = useMemo(() => {
    if (selectedRating === 'All') {
      return feedbacks;
    }
    const targetRating = parseInt(selectedRating);
    return feedbacks.filter((fb) => Math.round(fb.rating) === targetRating);
  }, [feedbacks, selectedRating]);

  if (feedbacks.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No feedbacks yet</Text>
      </View>
    );
  }

  const ratingFilters = ['All', '5', '4', '3', '2', '1'];

  const renderFeedbackItem = ({ item }) => (
    <View style={styles.feedbackItem}>
      {/* Rating Stars */}
      <View style={styles.feedbackRating}>
        <RatingStars rating={item.rating} size={14} color={COLORS.primary} />
      </View>

      {/* Comment */}
      <Text style={styles.feedbackComment}>{item.comment}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Rating Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterContainer}
        contentContainerStyle={styles.filterContent}
      >
        {ratingFilters.map((rating) => (
          <TouchableOpacity
            key={rating}
            style={[
              styles.filterChip,
              selectedRating === rating && styles.filterChipActive,
            ]}
            onPress={() => setSelectedRating(rating)}
          >
            <Text
              style={[
                styles.filterChipText,
                selectedRating === rating && styles.filterChipTextActive,
              ]}
            >
              {rating === 'All' ? 'All' : `${rating} stars`} ({ratingCounts[rating]})
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Feedbacks List */}
      {filteredFeedbacks.length === 0 ? (
        <View style={styles.emptyFilterContainer}>
          <Text style={styles.emptyFilterText}>
            No feedbacks with {selectedRating} rating
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredFeedbacks}
          keyExtractor={(item, index) => `${index}-${item.rating}`}
          renderItem={renderFeedbackItem}
          scrollEnabled={false}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  filterContainer: {
    marginBottom: 16,
  },
  filterContent: {
    paddingRight: 16,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: COLORS.gray100,
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.gray700,
  },
  filterChipTextActive: {
    color: COLORS.white,
  },
  feedbackItem: {
    paddingVertical: 12,
  },
  feedbackRating: {
    marginBottom: 6,
  },
  feedbackComment: {
    fontSize: 13,
    color: COLORS.gray700,
    lineHeight: 18,
  },
  separator: {
    height: 1,
    backgroundColor: COLORS.gray200,
    marginVertical: 12,
  },
  emptyContainer: {
    paddingHorizontal: 16,
    paddingVertical: 24,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.gray500,
  },
  emptyFilterContainer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  emptyFilterText: {
    fontSize: 13,
    color: COLORS.gray500,
  },
});
