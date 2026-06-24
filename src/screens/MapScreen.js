import React from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome, MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';

const stores = [
  {
    id: '1',
    name: 'Bvlgari Boutique',
    address: '88 Luxury Avenue, District 1',
    distance: '0.8 km',
    markerPosition: { top: '24%', left: '68%' },
  },
  {
    id: '2',
    name: 'Michael Kors Store',
    address: '21 Fashion Street, Central Mall',
    distance: '1.4 km',
    markerPosition: { top: '56%', left: '28%' },
  },
  {
    id: '3',
    name: 'Fendi Corner',
    address: '5 Designer Lane, Grand Plaza',
    distance: '2.1 km',
    markerPosition: { top: '38%', left: '44%' },
  },
  {
    id: '4',
    name: 'Luxury Handbag Center',
    address: '102 Premium Road, City Center',
    distance: '3.6 km',
    markerPosition: { top: '70%', left: '72%' },
  },
];

export default function MapScreen({ navigation }) {
  const insets = useSafeAreaInsets();

  const renderStore = ({ item }) => (
    <View style={styles.storeCard}>
      <View style={styles.storeIcon}>
        <FontAwesome name="shopping-bag" size={18} color={COLORS.white} />
      </View>

      <View style={styles.storeInfo}>
        <Text style={styles.storeName}>{item.name}</Text>
        <Text style={styles.storeAddress}>{item.address}</Text>
      </View>

      <View style={styles.distanceBadge}>
        <Text style={styles.distanceText}>{item.distance}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Text style={styles.title}>Handbag Stores Near You</Text>
        <Text style={styles.subtitle}>
          Explore nearby boutique locations and browse handbags online.
        </Text>
      </View>

      <View style={styles.mapCard}>
        <View style={styles.mapHeader}>
          <View>
            <Text style={styles.mapTitle}>Mock Store Map</Text>
            <Text style={styles.mapSubtitle}>Map integration placeholder</Text>
          </View>
          <MaterialCommunityIcons
            name="map-marker-radius"
            size={28}
            color={COLORS.primary}
          />
        </View>

        <View style={styles.mockMap}>
          <View style={[styles.road, styles.roadHorizontal]} />
          <View style={[styles.road, styles.roadVertical]} />
          <View style={[styles.road, styles.roadDiagonal]} />

          {stores.map((store, index) => (
            <View
              key={store.id}
              style={[styles.marker, store.markerPosition]}
            >
              <Text style={styles.markerText}>{index + 1}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.actionRow}>
        <TouchableOpacity
          style={styles.viewHandbagsButton}
          onPress={() => navigation.navigate('Home')}
          activeOpacity={0.85}
        >
          <FontAwesome name="shopping-bag" size={16} color={COLORS.white} />
          <Text style={styles.viewHandbagsText}>View Handbags</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={stores}
        keyExtractor={(item) => item.id}
        renderItem={renderStore}
        contentContainerStyle={styles.listContent}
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
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.black,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 13,
    color: COLORS.gray500,
    lineHeight: 18,
  },
  mapCard: {
    marginHorizontal: 16,
    borderRadius: 8,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  mapHeader: {
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  mapTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.black,
  },
  mapSubtitle: {
    marginTop: 2,
    fontSize: 12,
    color: COLORS.gray500,
  },
  mockMap: {
    height: 230,
    backgroundColor: '#F8E9ED',
    position: 'relative',
    overflow: 'hidden',
  },
  road: {
    position: 'absolute',
    backgroundColor: COLORS.white,
    opacity: 0.9,
  },
  roadHorizontal: {
    width: '120%',
    height: 28,
    top: '48%',
    left: '-10%',
  },
  roadVertical: {
    width: 30,
    height: '120%',
    top: '-10%',
    left: '52%',
  },
  roadDiagonal: {
    width: 28,
    height: '140%',
    top: '-20%',
    left: '28%',
    transform: [{ rotate: '36deg' }],
  },
  marker: {
    position: 'absolute',
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: COLORS.white,
    elevation: 4,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 3,
  },
  markerText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  actionRow: {
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  viewHandbagsButton: {
    height: 46,
    borderRadius: 8,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewHandbagsText: {
    marginLeft: 8,
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 120,
  },
  storeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    backgroundColor: COLORS.gray100,
    marginBottom: 10,
  },
  storeIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  storeInfo: {
    flex: 1,
  },
  storeName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.black,
  },
  storeAddress: {
    marginTop: 3,
    fontSize: 12,
    color: COLORS.gray500,
    lineHeight: 17,
  },
  distanceBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: COLORS.white,
  },
  distanceText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
});
