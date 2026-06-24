import React, { useContext, useMemo, useRef, useState } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome, MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import { FavoriteContext } from '../context/FavoriteContext';
import { CurrentHandbagContext } from '../context/CurrentHandbagContext';
import { navigate } from '../navigation/navigationRef';

export const FloatingQuickMenu = () => {
  const insets = useSafeAreaInsets();
  const [isOpen, setIsOpen] = useState(false);
  const menuAnim = useRef(new Animated.Value(0)).current;

  const { currentHandbag } = useContext(CurrentHandbagContext);
  const { checkIsFavorite, toggleFavorite } = useContext(FavoriteContext);

  const currentHandbagIsFavorite = currentHandbag
    ? checkIsFavorite(currentHandbag.id)
    : false;

  const closeMenu = () => {
    Animated.spring(menuAnim, {
      toValue: 0,
      useNativeDriver: true,
    }).start();
    setIsOpen(false);
  };

  const openMenu = () => {
    Animated.spring(menuAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
    setIsOpen(true);
  };

  const toggleMenu = () => {
    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  };

  const goToTab = (screen) => {
    navigate('MainTabs', { screen });
    closeMenu();
  };

  const handleBrowse = () => {
    navigate('MainTabs', {
      screen: 'Home',
      params: { focusSearch: true },
    });
    closeMenu();
  };

  const handleToggleFavorite = async () => {
    if (!currentHandbag) return;
    await toggleFavorite(currentHandbag);
    closeMenu();
  };

  const actions = useMemo(() => {
    const baseActions = [
      {
        label: 'Home',
        icon: 'home',
        iconSet: 'FontAwesome',
        onPress: () => goToTab('Home'),
      },
      {
        label: 'Favorites',
        icon: 'heart',
        iconSet: 'FontAwesome',
        onPress: () => goToTab('Favorites'),
      },
      {
        label: 'Browse Handbags',
        icon: 'shopping-bag',
        iconSet: 'MaterialCommunityIcons',
        onPress: handleBrowse,
      },
    ];

    if (currentHandbag) {
      baseActions.push({
        label: currentHandbagIsFavorite
          ? 'Remove from Favorite'
          : 'Add to Favorite',
        icon: currentHandbagIsFavorite ? 'heart-broken' : 'heart-plus',
        iconSet: 'MaterialCommunityIcons',
        onPress: handleToggleFavorite,
      });
    }

    baseActions.push({
      label: 'Close',
      icon: 'close',
      iconSet: 'MaterialCommunityIcons',
      onPress: closeMenu,
    });

    return baseActions;
  }, [currentHandbag, currentHandbagIsFavorite]);

  const renderIcon = (action) => {
    if (action.iconSet === 'FontAwesome') {
      return <FontAwesome name={action.icon} size={17} color={COLORS.white} />;
    }

    return (
      <MaterialCommunityIcons
        name={action.icon}
        size={19}
        color={COLORS.white}
      />
    );
  };

  return (
    <View style={[styles.container, { bottom: insets.bottom + 20 }]}>
      {isOpen && (
        <Animated.View
          style={[
            styles.menuPanel,
            {
              opacity: menuAnim,
              transform: [
                {
                  translateY: menuAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [16, 0],
                  }),
                },
                {
                  scale: menuAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.96, 1],
                  }),
                },
              ],
            },
          ]}
        >
          {actions.map((action) => (
            <TouchableOpacity
              key={action.label}
              style={styles.menuAction}
              onPress={action.onPress}
              activeOpacity={0.85}
            >
              <View style={styles.actionIcon}>{renderIcon(action)}</View>
              <Text style={styles.actionText}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </Animated.View>
      )}

      <TouchableOpacity
        style={styles.mainButton}
        onPress={toggleMenu}
        activeOpacity={0.85}
      >
        <MaterialCommunityIcons
          name={isOpen ? 'close' : 'menu'}
          size={26}
          color={COLORS.white}
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: 18,
    zIndex: 999,
    alignItems: 'flex-end',
  },
  menuPanel: {
    minWidth: 210,
    backgroundColor: COLORS.white,
    borderRadius: 8,
    paddingVertical: 8,
    marginBottom: 12,
    elevation: 8,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.24,
    shadowRadius: 6,
  },
  menuAction: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  actionIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  actionText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.gray700,
  },
  mainButton: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
});
