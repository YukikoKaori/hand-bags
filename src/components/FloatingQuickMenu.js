import React, { useEffect, useMemo, useRef, useState } from 'react';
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
import { navigate } from '../navigation/navigationRef';

const BUTTON_SIZE = 66;

export const FloatingQuickMenu = () => {
  const insets = useSafeAreaInsets();
  const [isOpen, setIsOpen] = useState(false);
  const menuAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    return () => {
      menuAnim.stopAnimation();
      menuAnim.setValue(0);
    };
  }, [menuAnim]);

  const closeMenu = () => {
    menuAnim.stopAnimation();
    Animated.spring(menuAnim, {
      toValue: 0,
      useNativeDriver: true,
    }).start();
    setIsOpen(false);
  };

  const openMenu = () => {
    menuAnim.stopAnimation();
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
    setIsOpen(false);
    menuAnim.stopAnimation();
    menuAnim.setValue(0);
    navigate('MainTabs', { screen });
  };

  const actions = useMemo(
    () => [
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
        label: 'AI',
        icon: 'robot',
        iconSet: 'MaterialCommunityIcons',
        onPress: () => goToTab('AI'),
      },
      {
        label: 'Map',
        icon: 'map',
        iconSet: 'FontAwesome',
        onPress: () => goToTab('Map'),
      },
      {
        label: 'Profile',
        icon: 'user',
        iconSet: 'FontAwesome',
        onPress: () => goToTab('Profile'),
      },
    ],
    []
  );

  const renderIcon = (action) => {
    if (action.iconSet === 'FontAwesome') {
      return <FontAwesome name={action.icon} size={18} color={COLORS.white} />;
    }

    return (
      <MaterialCommunityIcons
        name={action.icon}
        size={20}
        color={COLORS.white}
      />
    );
  };

  return (
    <View
      pointerEvents="box-none"
      style={[styles.container, { bottom: insets.bottom + 32 }]}
    >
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
                    outputRange: [18, 0],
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
          size={30}
          color={COLORS.white}
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: 22,
    zIndex: 999,
    alignItems: 'flex-end',
  },
  menuPanel: {
    width: 260,
    backgroundColor: COLORS.white,
    borderRadius: 22,
    paddingVertical: 8,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    elevation: 8,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
  },
  menuAction: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  actionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  actionText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.gray700,
  },
  mainButton: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.28,
    shadowRadius: 6,
  },
});
