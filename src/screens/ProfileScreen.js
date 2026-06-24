import React, { useContext } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome, MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import { BRAND } from '../constants/brand';
import { FavoriteContext } from '../context/FavoriteContext';

const profileLogo = require('../../assets/images/profile-logo.png');

const user = {
  name: 'Maison Kaori Member',
  email: 'member@maisonkaori.com',
  badge: 'Maison Club',
};

export default function ProfileScreen({ navigation }) {
  const { favorites, clearAllFavorites } = useContext(FavoriteContext);
  const favoriteCount = favorites.length;

  const confirmClearAll = () => {
    if (favoriteCount === 0) {
      Alert.alert('No favorites', 'Your favorite list is already empty.');
      return;
    }

    Alert.alert(
      'Clear favorites?',
      'This will remove all saved handbags from your favorites.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: clearAllFavorites,
        },
      ]
    );
  };

  const menuItems = [
    {
      title: 'My Favorites',
      subtitle: 'View saved handbags',
      icon: 'heart',
      iconSet: 'FontAwesome',
      onPress: () => navigation.navigate('Favorites'),
    },
    {
      title: BRAND.aiName,
      subtitle: 'Ask for handbag recommendations',
      icon: 'robot-happy',
      iconSet: 'MaterialCommunityIcons',
      onPress: () => navigation.navigate('AI'),
    },
    {
      title: 'Store Map',
      subtitle: 'Find nearby boutiques',
      icon: 'map-marker-radius',
      iconSet: 'MaterialCommunityIcons',
      onPress: () => navigation.navigate('Map'),
    },
  ];

  const renderIcon = (item, size = 18, color = COLORS.primary) => {
    if (item.iconSet === 'FontAwesome') {
      return <FontAwesome name={item.icon} size={size} color={color} />;
    }

    return (
      <MaterialCommunityIcons name={item.icon} size={size + 1} color={color} />
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.headerTextBlock}>
            <Text style={styles.headerTitle}>My Profile</Text>
            <Text style={styles.headerSubtitle}>
              Manage your {BRAND.shopName} account
            </Text>
          </View>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Image
              source={profileLogo}
              style={styles.avatarImage}
              resizeMode="cover"
            />
          </View>

          <View style={styles.profileInfo}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{user.badge}</Text>
            </View>
            <Text style={styles.userName}>{user.name}</Text>
            <Text style={styles.userEmail}>{user.email}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.menuCard}>
            {menuItems.map((item, index) => (
              <TouchableOpacity
                key={item.title}
                style={[
                  styles.menuItem,
                  index < menuItems.length - 1 && styles.menuDivider,
                ]}
                onPress={item.onPress}
                activeOpacity={0.85}
              >
                <View style={styles.menuIcon}>{renderIcon(item)}</View>
                <View style={styles.menuTextBlock}>
                  <Text style={styles.menuTitle}>{item.title}</Text>
                  <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
                </View>
                <FontAwesome
                  name="angle-right"
                  size={20}
                  color={COLORS.gray500}
                />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About App</Text>
          <View style={styles.aboutCard}>
            <Text style={styles.aboutTitle}>{BRAND.shopName}</Text>
            <Text style={styles.aboutText}>
              A curated luxury handbag shopping app with favorites, product
              detail, AI recommendations, and boutique discovery.
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.dangerTitle}>Danger Zone</Text>
          <TouchableOpacity
            style={[
              styles.clearButton,
              favoriteCount === 0 && styles.clearButtonDisabled,
            ]}
            onPress={confirmClearAll}
            activeOpacity={0.85}
            disabled={favoriteCount === 0}
          >
            <FontAwesome
              name="trash"
              size={16}
              color={favoriteCount === 0 ? COLORS.gray500 : COLORS.red}
            />
            <Text
              style={[
                styles.clearButtonText,
                favoriteCount === 0 && styles.clearButtonTextDisabled,
              ]}
            >
              Clear all favorites
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  contentContainer: {
    paddingHorizontal: 22,
    paddingBottom: 140,
  },
  header: {
    paddingTop: 10,
    paddingBottom: 20,
  },
  headerTextBlock: {
    width: '100%',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: COLORS.black,
  },
  headerSubtitle: {
    marginTop: 5,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.gray500,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderRadius: 26,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  avatar: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: COLORS.white,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 5,
    elevation: 4,
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  profileInfo: {
    flex: 1,
    marginLeft: 16,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: '#FFF1F3',
    marginBottom: 8,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primary,
  },
  userName: {
    fontSize: 19,
    lineHeight: 24,
    fontWeight: '900',
    color: COLORS.black,
  },
  userEmail: {
    marginTop: 5,
    fontSize: 13,
    color: COLORS.gray500,
  },
  favoriteSummaryCard: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 24,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 7,
    elevation: 2,
  },
  favoriteSummaryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFF1F3',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  favoriteSummaryTextBlock: {
    flex: 1,
  },
  favoriteSummaryTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.black,
  },
  favoriteSummarySubtitle: {
    marginTop: 3,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.gray500,
  },
  section: {
    marginTop: 22,
  },
  sectionTitle: {
    marginBottom: 10,
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.black,
  },
  menuCard: {
    borderRadius: 22,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    overflow: 'hidden',
  },
  menuItem: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  menuDivider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  menuIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFF1F3',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  menuTextBlock: {
    flex: 1,
    paddingRight: 12,
  },
  menuTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.black,
  },
  menuSubtitle: {
    marginTop: 3,
    fontSize: 12,
    color: COLORS.gray500,
  },
  aboutCard: {
    padding: 16,
    borderRadius: 22,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  aboutTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.black,
    marginBottom: 6,
  },
  aboutText: {
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.gray700,
  },
  dangerTitle: {
    marginBottom: 10,
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.red,
  },
  clearButton: {
    height: 52,
    borderRadius: 18,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.red,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearButtonDisabled: {
    borderColor: COLORS.gray200,
    backgroundColor: COLORS.gray100,
  },
  clearButtonText: {
    marginLeft: 8,
    color: COLORS.red,
    fontSize: 14,
    fontWeight: '800',
  },
  clearButtonTextDisabled: {
    color: COLORS.gray500,
  },
});
