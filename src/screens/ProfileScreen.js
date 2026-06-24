import React, { useContext } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome, MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import { FavoriteContext } from '../context/FavoriteContext';

export default function ProfileScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { favorites, clearAllFavorites } = useContext(FavoriteContext);

  const favoriteCount = favorites.length;

  const confirmClearAll = () => {
    if (favoriteCount === 0) {
      Alert.alert('No favorites', 'Your favorite list is already empty.');
      return;
    }

    Alert.alert(
      'Clear all favorites?',
      'This will remove every handbag from your favorite list.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: clearAllFavorites,
        },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.contentContainer,
        { paddingTop: insets.top + 18 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.profileHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>M</Text>
        </View>

        <Text style={styles.userName}>MMA Student</Text>
        <Text style={styles.userEmail}>mma.handbag@example.com</Text>

        <View style={styles.favoriteSummary}>
          <View style={styles.summaryIcon}>
            <FontAwesome name="heart" size={18} color={COLORS.white} />
          </View>
          <View>
            <Text style={styles.summaryNumber}>{favoriteCount}</Text>
            <Text style={styles.summaryLabel}>
              Favorite handbag{favoriteCount === 1 ? '' : 's'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.actionsSection}>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation.navigate('Favorites')}
          activeOpacity={0.85}
        >
          <FontAwesome name="heart" size={16} color={COLORS.white} />
          <Text style={styles.primaryButtonText}>Go to Favorites</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.dangerButton}
          onPress={confirmClearAll}
          activeOpacity={0.85}
        >
          <FontAwesome name="trash" size={16} color={COLORS.red} />
          <Text style={styles.dangerButtonText}>Clear All Favorites</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <MaterialCommunityIcons
            name="shopping-outline"
            size={22}
            color={COLORS.primary}
          />
          <Text style={styles.sectionTitle}>About App</Text>
        </View>
        <Text style={styles.aboutText}>
          MMA Handbag App is an Expo React Native assignment app for browsing
          luxury handbags, saving favorites with AsyncStorage, viewing product
          detail, chatting with a rule-based handbag assistant, and exploring
          nearby store placeholders.
        </Text>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <MaterialCommunityIcons
            name="check-circle-outline"
            size={22}
            color={COLORS.success}
          />
          <Text style={styles.sectionTitle}>Implemented Features</Text>
        </View>

        <View style={styles.featureRow}>
          <Text style={styles.featureText}>Bottom Tabs and Root Stack</Text>
        </View>
        <View style={styles.featureRow}>
          <Text style={styles.featureText}>MockAPI handbag data</Text>
        </View>
        <View style={styles.featureRow}>
          <Text style={styles.featureText}>Persistent favorite list</Text>
        </View>
        <View style={styles.featureRow}>
          <Text style={styles.featureText}>Rule-based AI chatbot</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingBottom: 120,
  },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: 22,
    borderRadius: 8,
    backgroundColor: COLORS.gray100,
  },
  avatar: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: COLORS.white,
    elevation: 3,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.16,
    shadowRadius: 3,
  },
  avatarText: {
    color: COLORS.white,
    fontSize: 38,
    fontWeight: '700',
  },
  userName: {
    marginTop: 12,
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.black,
  },
  userEmail: {
    marginTop: 4,
    fontSize: 13,
    color: COLORS.gray500,
  },
  favoriteSummary: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  summaryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  summaryNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.black,
  },
  summaryLabel: {
    fontSize: 12,
    color: COLORS.gray500,
  },
  actionsSection: {
    marginTop: 16,
  },
  primaryButton: {
    height: 48,
    borderRadius: 8,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    marginLeft: 8,
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },
  dangerButton: {
    marginTop: 10,
    height: 48,
    borderRadius: 8,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.red,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerButtonText: {
    marginLeft: 8,
    color: COLORS.red,
    fontSize: 14,
    fontWeight: '700',
  },
  section: {
    marginTop: 16,
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    backgroundColor: COLORS.white,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.black,
  },
  aboutText: {
    fontSize: 13,
    color: COLORS.gray700,
    lineHeight: 20,
  },
  featureRow: {
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  featureText: {
    fontSize: 13,
    color: COLORS.gray700,
    fontWeight: '600',
  },
});
