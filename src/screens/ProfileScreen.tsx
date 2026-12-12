import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  CheckCircle,
  Edit,
  MapPin,
  Phone,
  Star,
} from 'lucide-react-native';
import {
  AppAvatar,
  AppBadge,
  AppButton,
  AppCard,
  AppHeader,
  AppInput,
} from '../components/ui';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { api } from '../services/api';
import { colors } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Profile'>;

export default function ProfileScreen({ navigation, route }: Props) {
  const { user, setUser, t } = useApp();
  const [editing, setEditing] = useState(Boolean(route.params?.editMode));
  const [name, setName] = useState(user?.name || '');
  const [location, setLocation] = useState(user?.farmLocation || '');

  const handleSave = async () => {
    if (user) {
      try {
        const res = await api.updateProfile({
          userId: user.id,
          name: name.trim() || user.name,
          farmLocation: location.trim(),
        });
        if (res.user) {
          setUser(res.user);
        }
      } catch {
        setUser({
          ...user,
          name: name.trim() || user.name,
          farmLocation: location.trim(),
        });
      }
    }
    setEditing(false);
  };

  return (
    <View style={styles.container}>
      <AppHeader title={t('profile')} onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Profile Header Card */}
        <AppCard style={styles.card}>
          <View style={styles.topRow}>
            <AppAvatar
              label={user?.name || 'U'}
              imageUri={user?.profilePhoto}
              size={72}
            />
            <View style={styles.info}>
              <View style={styles.nameRow}>
                <Text style={styles.name}>{user?.name || 'User'}</Text>
                {user?.verified ? (
                  <CheckCircle size={18} color={colors.green600} />
                ) : null}
              </View>
              <AppBadge
                label={user?.role?.toUpperCase() || 'USER'}
                variant="secondary"
              />
              <View style={styles.ratingRow}>
                <Star
                  size={15}
                  color={colors.yellow500}
                  fill={colors.yellow500}
                />
                <Text style={styles.ratingVal}>
                  {(user?.rating ?? 0).toFixed(1)}
                </Text>
                <Text style={styles.reviews}>
                  ({user?.reviewCount ?? 0} reviews)
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => setEditing((prev) => !prev)}
              style={styles.editBtn}
            >
              <Edit size={16} color={colors.gray900} />
            </TouchableOpacity>
          </View>

          {editing ? (
            <View style={styles.editBox}>
              <AppInput label={t('fullName')} value={name} onChangeText={setName} />
              <AppInput
                label={t('farmLocation')}
                value={location}
                onChangeText={setLocation}
                placeholder="Enter location"
              />
              <AppButton title={t('save')} onPress={handleSave} />
            </View>
          ) : null}
        </AppCard>

        {/* Contact Information */}
        <AppCard style={styles.card}>
          <Text style={styles.sectionTitle}>Contact Information</Text>
          <View style={styles.contactRow}>
            <View style={styles.iconCircle}>
              <Phone size={18} color={colors.gray600} />
            </View>
            <View>
              <Text style={styles.contactLabel}>{t('mobileNumber')}</Text>
              <Text style={styles.contactVal}>
                {user?.mobile || 'Not provided'}
              </Text>
            </View>
          </View>

          {user?.farmLocation ? (
            <View style={styles.contactRow}>
              <View style={styles.iconCircle}>
                <MapPin size={18} color={colors.gray600} />
              </View>
              <View>
                <Text style={styles.contactLabel}>Location</Text>
                <Text style={styles.contactVal}>{user.farmLocation}</Text>
              </View>
            </View>
          ) : null}
        </AppCard>

        {/* Main Crops */}
        {user?.mainCrops && user.mainCrops.length > 0 ? (
          <AppCard style={styles.card}>
            <Text style={styles.sectionTitle}>{t('mainCrops')}</Text>
            <View style={styles.chipsWrap}>
              {user.mainCrops.map((crop) => (
                <AppBadge key={crop} label={crop} variant="secondary" />
              ))}
            </View>
          </AppCard>
        ) : null}

        {/* Verification Status */}
        <AppCard
          style={
            user?.verified ? styles.verifiedCard : styles.pendingCard
          }
        >
          <View style={styles.verifyRow}>
            <View
              style={[
                styles.verifyIcon,
                {
                  backgroundColor: user?.verified
                    ? colors.green600
                    : colors.yellow600,
                },
              ]}
            >
              <CheckCircle size={22} color={colors.white} />
            </View>
            <View style={styles.info}>
              <Text style={styles.verifyTitle}>
                {user?.verified ? 'Verified Account' : 'Verification Pending'}
              </Text>
              <Text style={styles.verifySub}>
                {user?.verified
                  ? 'Your account has been verified'
                  : 'Your documents are under review'}
              </Text>
            </View>
          </View>
        </AppCard>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray50,
  },
  scroll: {
    padding: 20,
    gap: 18,
  },
  card: {
    padding: 20,
    gap: 14,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  info: {
    flex: 1,
    gap: 6,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.gray900,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  ratingVal: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray900,
  },
  reviews: {
    fontSize: 13,
    color: colors.gray600,
  },
  editBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.gray200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editBox: {
    gap: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.gray100,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.gray900,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.gray100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactLabel: {
    fontSize: 12,
    color: colors.gray600,
  },
  contactVal: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.gray900,
    marginTop: 2,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  verifiedCard: {
    borderColor: colors.green200,
    backgroundColor: colors.green50,
    padding: 18,
  },
  pendingCard: {
    borderColor: colors.yellow200,
    backgroundColor: colors.yellow50,
    padding: 18,
  },
  verifyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  verifyIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.gray900,
  },
  verifySub: {
    fontSize: 13,
    color: colors.gray600,
    marginTop: 2,
  },
});
