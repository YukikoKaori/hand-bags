import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import { BRAND } from '../constants/brand';
import { handbagService } from '../services/handbagService';
import { FavoriteContext } from '../context/FavoriteContext';
import { HandbagCard } from '../components/HandbagCard';

const homeBanner = require('../../assets/images/home-banner.png');

function HomeListHeader({
  brands,
  searchInputRef,
  searchText,
  selectedBrand,
  onChangeSearchText,
  onSelectBrand,
}) {
  return (
    <SafeAreaView style={styles.headerContainer} edges={['top']}>
      <View style={styles.topRow}>
        <View style={styles.titleBlock}>
          <Text style={styles.greeting}>Welcome to</Text>
          <Text style={styles.headerTitle}>{BRAND.shopName}</Text>
          <Text style={styles.headerSubtitle}>{BRAND.tagline}</Text>
        </View>

        <View style={styles.avatarButton}>
          <FontAwesome name="bell-o" size={18} color={COLORS.primary} />
        </View>
      </View>

      <View style={styles.bannerCard}>
        <Image
          source={homeBanner}
          style={styles.bannerImage}
          resizeMode="cover"
        />
      </View>

      <View style={styles.searchWrapper}>
        <FontAwesome name="search" size={17} color={COLORS.gray500} />
        <TextInput
          ref={searchInputRef}
          style={styles.searchInput}
          placeholder="Search handbags..."
          placeholderTextColor={COLORS.gray500}
          value={searchText}
          onChangeText={onChangeSearchText}
          autoCorrect={false}
          returnKeyType="search"
        />
      </View>

      <View style={styles.filterSection}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          bounces={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.filterContent}
        >
          {brands.map((brand) => (
            <TouchableOpacity
              key={brand}
              style={[
                styles.filterChip,
                selectedBrand === brand && styles.filterChipActive,
              ]}
              onPress={() => onSelectBrand(brand)}
              activeOpacity={0.82}
            >
              <Text
                style={[
                  styles.filterChipText,
                  selectedBrand === brand && styles.filterChipTextActive,
                ]}
                numberOfLines={1}
              >
                {brand}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

export default function HomeScreen({ navigation, route }) {
  const { checkIsFavorite, toggleFavorite } = useContext(FavoriteContext);

  const [handbags, setHandbags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const searchInputRef = useRef(null);

  useEffect(() => {
    fetchHandbags();
  }, []);

  useEffect(() => {
    if (route.params?.focusSearch) {
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
        navigation.setParams({ focusSearch: false });
      }, 250);

      return () => clearTimeout(timer);
    }
  }, [route.params?.focusSearch, navigation]);

  const fetchHandbags = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await handbagService.getHandbags();
      const sorted = [...data].sort((a, b) => Number(b.cost) - Number(a.cost));
      setHandbags(sorted);
    } catch (err) {
      setError(err.message || 'Failed to fetch handbags');
    } finally {
      setLoading(false);
    }
  };

  const uniqueBrands = useMemo(() => {
    const brands = [...new Set(handbags.map((item) => item.brand))];
    return ['All', ...brands.sort()];
  }, [handbags]);

  const filteredHandbags = useMemo(() => {
    let result = handbags;

    if (selectedBrand !== 'All') {
      result = result.filter((item) => item.brand === selectedBrand);
    }

    if (searchText.trim()) {
      const lowerSearch = searchText.toLowerCase();
      result = result.filter((item) =>
        item.handbagName.toLowerCase().includes(lowerSearch)
      );
    }

    return result;
  }, [handbags, selectedBrand, searchText]);

  const handleCardPress = (handbag) => {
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

  const renderItem = ({ item }) => (
    <HandbagCard
      handbag={item}
      onPress={() => handleCardPress(item)}
      isFavorite={checkIsFavorite(item.id)}
      onToggleFavorite={handleToggleFavorite}
    />
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading handbags...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Error</Text>
        <Text style={styles.errorMessage}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchHandbags}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={filteredHandbags}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        numColumns={2}
        ListHeaderComponent={
          <HomeListHeader
            brands={uniqueBrands}
            searchInputRef={searchInputRef}
            searchText={searchText}
            selectedBrand={selectedBrand}
            onChangeSearchText={setSearchText}
            onSelectBrand={setSelectedBrand}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No handbags found</Text>
            <Text style={styles.emptySubtext}>
              Try different filters or search
            </Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={
          filteredHandbags.length > 0 ? styles.columnWrapper : undefined
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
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
    paddingHorizontal: 16,
  },
  headerContainer: {
    backgroundColor: COLORS.white,
    paddingBottom: 18,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 18,
  },
  titleBlock: {
    flex: 1,
    paddingRight: 16,
  },
  greeting: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  headerTitle: {
    marginTop: 4,
    fontSize: 36,
    fontWeight: '900',
    color: COLORS.black,
    lineHeight: 42,
  },
  headerSubtitle: {
    marginTop: 6,
    fontSize: 15,
    color: COLORS.gray500,
    lineHeight: 21,
  },
  avatarButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  bannerCard: {
    height: 172,
    marginHorizontal: 22,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: COLORS.gray100,
    position: 'relative',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  searchWrapper: {
    height: 58,
    marginHorizontal: 22,
    marginTop: 18,
    borderRadius: 21,
    paddingHorizontal: 16,
    backgroundColor: '#F6F6F6',
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    height: '100%',
    marginLeft: 10,
    fontSize: 15,
    color: COLORS.black,
  },
  filterSection: {
    marginTop: 16,
    marginBottom: 20,
  },
  filterContent: {
    paddingHorizontal: 22,
    alignItems: 'center',
  },
  filterChip: {
    minHeight: 46,
    justifyContent: 'center',
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 23,
    backgroundColor: COLORS.gray100,
    marginRight: 12,
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterChipText: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '700',
    color: COLORS.gray700,
  },
  filterChipTextActive: {
    color: COLORS.white,
  },
  listContent: {
    paddingBottom: 160,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    paddingHorizontal: 16,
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
  emptyContainer: {
    minHeight: 220,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 22,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.gray700,
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 13,
    color: COLORS.gray500,
  },
});
