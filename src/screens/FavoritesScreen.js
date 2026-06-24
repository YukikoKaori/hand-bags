import React, { useContext, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import { FavoriteContext } from '../context/FavoriteContext';
import { normalizeImageUrl } from '../utils/productMedia';

const { width } = Dimensions.get('window');
const cardWidth = (width - 48) / 2;

const formatPercentOff = (percent) => {
  if (!percent) return null;
  return `${Math.round(Number(percent) * 100)}% OFF`;
};

const getGenderDisplay = (handbag) => {
  const isWomen = handbag.gender === true || handbag.gender === 1;
  return {
    icon: isWomen ? 'venus' : 'mars',
    label: isWomen ? 'Women' : 'Men',
  };
};

function FavoriteProductCard({
  handbag,
  selected,
  selectMode,
  onPress,
  onSelect,
  onRemovePress,
}) {
  const imageUrl = useMemo(() => normalizeImageUrl(handbag), [handbag]);
  const [imageFailed, setImageFailed] = useState(false);
  const percentOffText = formatPercentOff(handbag.percentOff);
  const genderInfo = getGenderDisplay(handbag);

  useEffect(() => {
    setImageFailed(false);
  }, [imageUrl]);

  const handleSelectPress = (event) => {
    event.stopPropagation?.();
    onSelect();
  };

  const handleRemovePress = (event) => {
    event.stopPropagation?.();
    onRemovePress();
  };

  return (
    <TouchableOpacity
      style={[styles.productCard, selected && styles.productCardSelected]}
      onPress={onPress}
      activeOpacity={0.82}
    >
      <View style={styles.imageContainer}>
        {imageUrl && !imageFailed ? (
          <Image
            source={{ uri: imageUrl }}
            style={styles.productImage}
            resizeMode="cover"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <View style={styles.imageFallback}>
            <FontAwesome name="image" size={30} color={COLORS.gray500} />
            <Text style={styles.imageFallbackText}>No image</Text>
          </View>
        )}

        {selectMode && (
          <TouchableOpacity
            style={[
              styles.checkboxButton,
              selected && styles.checkboxButtonSelected,
            ]}
            onPress={handleSelectPress}
            activeOpacity={0.85}
          >
            <FontAwesome
              name={selected ? 'check' : 'circle-o'}
              size={selected ? 15 : 18}
              color={selected ? COLORS.white : COLORS.primary}
            />
          </TouchableOpacity>
        )}

        {percentOffText && (
          <View
            style={[
              styles.saleBadge,
              selectMode && styles.saleBadgeWithCheckbox,
            ]}
          >
            <Text style={styles.saleBadgeText}>{percentOffText}</Text>
          </View>
        )}

        {!selectMode && (
          <TouchableOpacity
            style={styles.favoriteButton}
            onPress={handleRemovePress}
            activeOpacity={0.85}
          >
            <FontAwesome name="heart" size={18} color={COLORS.red} />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.productInfo}>
        <Text style={styles.productName} numberOfLines={2}>
          {handbag.handbagName}
        </Text>
        <Text style={styles.productBrand} numberOfLines={1}>
          {handbag.brand}
        </Text>

        <View style={styles.genderRow}>
          <FontAwesome name={genderInfo.icon} size={12} color={COLORS.gray500} />
          <Text style={styles.genderText}>{genderInfo.label}</Text>
        </View>

        <Text style={styles.productPrice}>
          ${Number(handbag.cost).toFixed(2)}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

export default function FavoritesScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const {
    favorites,
    loadingFavorites,
    removeFromFavorite,
    removeManyFavorites,
    clearAllFavorites,
  } = useContext(FavoriteContext);

  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);

  const sortedFavorites = useMemo(() => {
    return [...favorites].sort((a, b) => Number(b.cost) - Number(a.cost));
  }, [favorites]);

  const selectedCount = selectedIds.length;
  const allSelected =
    sortedFavorites.length > 0 && selectedCount === sortedFavorites.length;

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

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
      return;
    }

    setSelectedIds(sortedFavorites.map((item) => item.id));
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

  const confirmRemoveOne = (handbagId) => {
    Alert.alert(
      'Remove from Favorites?',
      'Do you want to remove this handbag from your favorites?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            await removeFromFavorite(handbagId);
            setSelectedIds((currentIds) =>
              currentIds.filter((selectedId) => selectedId !== handbagId)
            );
          },
        },
      ]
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
      'Remove Favorites?',
      `Are you sure you want to remove ${selectedCount} selected handbag${selectedCount > 1 ? 's' : ''} from your favorites?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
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
      <FavoriteProductCard
        handbag={item}
        selected={isSelected}
        selectMode={selectMode}
        onPress={() => handleCardPress(item)}
        onSelect={() => toggleSelected(item.id)}
        onRemovePress={() => confirmRemoveOne(item.id)}
      />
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
          activeOpacity={0.85}
        >
          <Text style={styles.browseButtonText}>Browse Handbags</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View style={styles.headerTextBlock}>
          <Text style={styles.title}>Favorites</Text>
          <Text style={styles.subtitle}>
            {favorites.length} saved handbag{favorites.length > 1 ? 's' : ''}
          </Text>
        </View>

        {!selectMode ? (
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.headerButton}
              onPress={() => setSelectMode(true)}
              activeOpacity={0.85}
            >
              <Text style={styles.headerButtonText}>Select</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.clearButton}
              onPress={confirmClearAll}
              activeOpacity={0.85}
            >
              <Text style={styles.clearButtonText}>Clear All</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.headerButton}
            onPress={resetSelection}
            activeOpacity={0.85}
          >
            <Text style={styles.headerButtonText}>Cancel</Text>
          </TouchableOpacity>
        )}
      </View>

      {selectMode && (
        <View style={styles.selectionToolbar}>
          <View style={styles.selectionLeft}>
            <Text style={styles.selectionText}>{selectedCount} selected</Text>
            <TouchableOpacity
              style={styles.selectAllButton}
              onPress={toggleSelectAll}
              activeOpacity={0.85}
            >
              <Text style={styles.selectAllText}>
                {allSelected ? 'Unselect All' : 'Select All'}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[
              styles.deleteSelectedButton,
              selectedCount === 0 && styles.deleteSelectedButtonDisabled,
            ]}
            onPress={confirmDeleteSelected}
            disabled={selectedCount === 0}
            activeOpacity={0.85}
          >
            <FontAwesome
              name="trash"
              size={13}
              color={selectedCount === 0 ? COLORS.gray500 : COLORS.white}
            />
            <Text
              style={[
                styles.deleteSelectedText,
                selectedCount === 0 && styles.deleteSelectedTextDisabled,
              ]}
            >
              Delete Selected
            </Text>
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
    backgroundColor: '#FAFAFA',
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
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  headerTextBlock: {
    flex: 1,
    paddingRight: 10,
  },
  title: {
    fontSize: 25,
    fontWeight: '900',
    color: COLORS.black,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.gray500,
    marginTop: 3,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: COLORS.gray100,
    marginLeft: 8,
  },
  headerButtonText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.gray700,
  },
  clearButton: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: '#FFF1F3',
    marginLeft: 8,
  },
  clearButtonText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.red,
  },
  selectionToolbar: {
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectionLeft: {
    flex: 1,
    paddingRight: 10,
  },
  selectionText: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.black,
  },
  selectAllButton: {
    marginTop: 4,
    alignSelf: 'flex-start',
  },
  selectAllText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primary,
  },
  deleteSelectedButton: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.red,
    paddingHorizontal: 12,
    borderRadius: 18,
  },
  deleteSelectedButtonDisabled: {
    backgroundColor: COLORS.gray100,
  },
  deleteSelectedText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '800',
    marginLeft: 6,
  },
  deleteSelectedTextDisabled: {
    color: COLORS.gray500,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 124,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  productCard: {
    width: cardWidth,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    overflow: 'hidden',
    marginVertical: 8,
    borderWidth: 1.5,
    borderColor: COLORS.gray200,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 5,
    elevation: 2,
  },
  productCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: '#FFF9FB',
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: cardWidth,
    backgroundColor: COLORS.gray100,
  },
  productImage: {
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
    fontWeight: '700',
    color: COLORS.gray500,
  },
  checkboxButton: {
    position: 'absolute',
    top: 8,
    left: 8,
    zIndex: 3,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.18,
    shadowRadius: 3,
    elevation: 3,
  },
  checkboxButtonSelected: {
    backgroundColor: COLORS.primary,
  },
  saleBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    zIndex: 2,
    backgroundColor: COLORS.red,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  saleBadgeWithCheckbox: {
    left: 48,
  },
  saleBadgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '900',
  },
  favoriteButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.16,
    shadowRadius: 3,
    elevation: 3,
  },
  productInfo: {
    paddingHorizontal: 10,
    paddingTop: 9,
    paddingBottom: 11,
  },
  productName: {
    minHeight: 34,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '800',
    color: COLORS.black,
  },
  productBrand: {
    marginTop: 5,
    fontSize: 11,
    color: COLORS.gray500,
    fontWeight: '600',
  },
  genderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 7,
  },
  genderText: {
    fontSize: 11,
    color: COLORS.gray500,
    marginLeft: 4,
  },
  productPrice: {
    marginTop: 7,
    fontSize: 15,
    fontWeight: '900',
    color: COLORS.primary,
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
    fontWeight: '800',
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
    borderRadius: 18,
  },
  browseButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '800',
  },
});
