import React, { useContext, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import { FavoriteContext } from '../context/FavoriteContext';
import { HandbagCard } from '../components/HandbagCard';

export default function FavoritesScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const {
    favorites,
    loadingFavorites,
    removeFromFavorite,
    removeManyFavorites,
    clearAllFavorites,
    checkIsFavorite,
  } = useContext(FavoriteContext);

  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);

  const sortedFavorites = useMemo(() => {
    return [...favorites].sort((a, b) => Number(b.cost) - Number(a.cost));
  }, [favorites]);

  const selectedCount = selectedIds.length;

  const resetSelection = () => {
    setSelectedIds([]);
    setSelectMode(false);
  };

  const toggleSelected = (id) => {
    setSelectedIds((currentIds) => {
      if (currentIds.includes(id)) {
        return currentIds.filter((selectedId) => selectedId !== id);
      }

      return [...currentIds, id];
    });
  };

  const handleCardPress = (item) => {
    if (selectMode) {
      toggleSelected(item.id);
      return;
    }

    navigation.navigate('Detail', {
      handbagId: item.id,
      handbag: item,
    });
  };

  const handleRemoveOne = (handbagId) => {
    removeFromFavorite(handbagId);
    setSelectedIds((currentIds) =>
      currentIds.filter((selectedId) => selectedId !== handbagId)
    );
  };

  const confirmClearAll = () => {
    Alert.alert(
      'Clear all favorites?',
      'All handbags will be removed from your favorite list.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            await clearAllFavorites();
            resetSelection();
          },
        },
      ]
    );
  };

  const confirmDeleteSelected = () => {
    if (selectedCount === 0) {
      Alert.alert('No handbags selected', 'Please select at least one handbag.');
      return;
    }

    Alert.alert(
      'Delete selected favorites?',
      `${selectedCount} handbag${selectedCount > 1 ? 's' : ''} will be removed from favorites.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await removeManyFavorites(selectedIds);
            resetSelection();
          },
        },
      ]
    );
  };

  const renderFavorite = ({ item }) => {
    const isSelected = selectedIds.includes(item.id);

    return (
      <View style={styles.cardWrapper}>
        <HandbagCard
          handbag={item}
          onPress={() => handleCardPress(item)}
          isFavorite={checkIsFavorite(item.id)}
          onToggleFavorite={handleRemoveOne}
        />

        {selectMode && (
          <TouchableOpacity
            style={[
              styles.checkboxButton,
              isSelected && styles.checkboxButtonSelected,
            ]}
            onPress={() => toggleSelected(item.id)}
            activeOpacity={0.8}
          >
            <FontAwesome
              name={isSelected ? 'check-square' : 'square-o'}
              size={22}
              color={isSelected ? COLORS.white : COLORS.primary}
            />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  if (loadingFavorites) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading favorites...</Text>
      </View>
    );
  }

  if (favorites.length === 0) {
    return (
      <View style={[styles.emptyContainer, { paddingTop: insets.top }]}>
        <View style={styles.emptyIconCircle}>
          <FontAwesome name="heart-o" size={42} color={COLORS.primary} />
        </View>
        <Text style={styles.emptyTitle}>No favorite handbags yet</Text>
        <Text style={styles.emptyText}>
          Tap the heart on any handbag to save it here.
        </Text>
        <TouchableOpacity
          style={styles.browseButton}
          onPress={() => navigation.navigate('Home')}
          activeOpacity={0.8}
        >
          <Text style={styles.browseButtonText}>Browse Handbags</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <View>
          <Text style={styles.title}>Favorites</Text>
          <Text style={styles.subtitle}>
            {favorites.length} saved handbag{favorites.length > 1 ? 's' : ''}
          </Text>
        </View>

        {!selectMode ? (
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => setSelectMode(true)}
              activeOpacity={0.8}
            >
              <Text style={styles.secondaryButtonText}>Select</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.clearButton}
              onPress={confirmClearAll}
              activeOpacity={0.8}
            >
              <Text style={styles.clearButtonText}>Clear All</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={resetSelection}
            activeOpacity={0.8}
          >
            <Text style={styles.secondaryButtonText}>Cancel</Text>
          </TouchableOpacity>
        )}
      </View>

      {selectMode && (
        <View style={styles.selectionBar}>
          <Text style={styles.selectionText}>
            {selectedCount} selected
          </Text>
          <TouchableOpacity
            style={[
              styles.deleteSelectedButton,
              selectedCount === 0 && styles.deleteSelectedButtonDisabled,
            ]}
            onPress={confirmDeleteSelected}
            disabled={selectedCount === 0}
            activeOpacity={0.8}
          >
            <FontAwesome name="trash" size={14} color={COLORS.white} />
            <Text style={styles.deleteSelectedText}>Delete Selected</Text>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={sortedFavorites}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderFavorite}
        contentContainerStyle={styles.listContent}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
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
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.black,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.gray500,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  secondaryButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: COLORS.gray100,
    marginLeft: 8,
  },
  secondaryButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.gray700,
  },
  clearButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: COLORS.red,
    marginLeft: 8,
  },
  clearButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.white,
  },
  selectionBar: {
    marginHorizontal: 16,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: COLORS.gray100,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectionText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.gray700,
  },
  deleteSelectedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.red,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  deleteSelectedButtonDisabled: {
    opacity: 0.45,
  },
  deleteSelectedText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 6,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 120,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  cardWrapper: {
    position: 'relative',
  },
  checkboxButton: {
    position: 'absolute',
    top: 16,
    left: 8,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.18,
    shadowRadius: 3,
  },
  checkboxButtonSelected: {
    backgroundColor: COLORS.primary,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: COLORS.gray700,
  },
  emptyContainer: {
    flex: 1,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  emptyIconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: COLORS.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.black,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.gray500,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 18,
  },
  browseButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 8,
  },
  browseButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },
});
