import React, { useState, useEffect, useMemo, useContext, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  TextInput,
  ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../constants/colors';
import { handbagService } from '../services/handbagService';
import { FavoriteContext } from '../context/FavoriteContext';
import { HandbagCard } from '../components/HandbagCard';

export default function HomeScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const {
    checkIsFavorite,
    toggleFavorite,
  } = useContext(FavoriteContext);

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
      // Sort by cost descending
      const sorted = [...data].sort((a, b) => Number(b.cost) - Number(a.cost));
      setHandbags(sorted);
    } catch (err) {
      setError(err.message || 'Failed to fetch handbags');
    } finally {
      setLoading(false);
    }
  };

  // Get unique brands sorted alphabetically
  const uniqueBrands = useMemo(() => {
    const brands = [...new Set(handbags.map((item) => item.brand))];
    return ['All', ...brands.sort()];
  }, [handbags]);

  // Filter and search handbags
  const filteredHandbags = useMemo(() => {
    let result = handbags;

    // Filter by brand
    if (selectedBrand !== 'All') {
      result = result.filter((item) => item.brand === selectedBrand);
    }

    // Filter by search text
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
        <TouchableOpacity
          style={styles.retryButton}
          onPress={fetchHandbags}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const renderItem = ({ item }) => (
    <HandbagCard
      handbag={item}
      onPress={() => handleCardPress(item)}
      isFavorite={checkIsFavorite(item.id)}
      onToggleFavorite={handleToggleFavorite}
    />
  );

  return (
    <View style={styles.container}>
      {/* Search Input */}
      <View style={[styles.searchContainer, { paddingTop: insets.top + 8 }]}>
        <TextInput
          ref={searchInputRef}
          style={styles.searchInput}
          placeholder="Search handbag..."
          placeholderTextColor={COLORS.gray500}
          value={searchText}
          onChangeText={setSearchText}
        />
      </View>

      {/* Brand Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterContainer}
        contentContainerStyle={styles.filterContent}
      >
        {uniqueBrands.map((brand) => (
          <TouchableOpacity
            key={brand}
            style={[
              styles.filterChip,
              selectedBrand === brand && styles.filterChipActive,
            ]}
            onPress={() => setSelectedBrand(brand)}
          >
            <Text
              style={[
                styles.filterChipText,
                selectedBrand === brand && styles.filterChipTextActive,
              ]}
            >
              {brand}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Handbags List */}
      {filteredHandbags.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No handbags found</Text>
          <Text style={styles.emptySubtext}>Try different filters or search</Text>
        </View>
      ) : (
        <FlatList
          data={filteredHandbags}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
        />
      )}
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
  searchContainer: {
    paddingHorizontal: 16,
    paddingBottom: 8,
    backgroundColor: COLORS.white,
  },
  searchInput: {
    height: 40,
    backgroundColor: COLORS.gray100,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    color: COLORS.black,
  },
  filterContainer: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  filterContent: {
    paddingRight: 16,
  },
  filterChip: {
    paddingHorizontal: 14,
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
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  columnWrapper: {
    justifyContent: 'space-between',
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray700,
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 13,
    color: COLORS.gray500,
  },
});
