import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Store, Tractor } from 'lucide-react-native';
import { AppButton } from '../components/ui';
import { useApp } from '../context/AppContext';
import { UserRole } from '../data/mockData';
import { RootStackParamList } from '../navigation/types';
import { colors, radii } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'RoleSelection'>;

const roles: {
  id: UserRole;
  name: string;
  description: string;
  renderIcon: (color: string) => React.ReactNode;
}[] = [
  {
    id: 'farmer',
    name: 'Farmer',
    description: 'I want to sell my crops to dealers',
    renderIcon: (color) => <Tractor size={24} color={color} />,
  },
  {
    id: 'dealer',
    name: 'Dealer',
    description: 'I want to buy crops from farmers',
    renderIcon: (color) => <Store size={24} color={color} />,
  },
];

export default function RoleSelectionScreen({ navigation }: Props) {
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const insets = useSafeAreaInsets();
  const { t } = useApp();

  const roleLabels: Record<UserRole, { name: string; desc: string }> = {
    farmer: { name: t('farmer'), desc: t('farmerDesc') },
    dealer: { name: t('dealer'), desc: t('dealerDesc') },
  };

  const handleContinue = () => {
    if (selectedRole) {
      navigation.navigate('Login', { role: selectedRole });
    }
  };

  return (
    <LinearGradient
      colors={[colors.green50, colors.green100]}
      style={[
        styles.container,
        {
          paddingTop: Math.max(insets.top, 24),
          paddingBottom: Math.max(insets.bottom, 24),
        },
      ]}
    >
      <View style={styles.inner}>
        <View style={styles.header}>
          <Text style={styles.title}>{t('selectRole')}</Text>
          <Text style={styles.subtitle}>{t('chooseRole')}</Text>
        </View>

        <View style={styles.list}>
          {roles.map((role) => {
            const selected = selectedRole === role.id;
            return (
              <TouchableOpacity
                key={role.id}
                activeOpacity={0.85}
                onPress={() => setSelectedRole(role.id)}
                style={[
                  styles.card,
                  selected ? styles.cardSelected : styles.cardDefault,
                ]}
              >
                <View
                  style={[
                    styles.iconBox,
                    { backgroundColor: selected ? colors.green600 : colors.gray100 },
                  ]}
                >
                  {role.renderIcon(selected ? colors.white : colors.gray600)}
                </View>
                <View style={styles.roleInfo}>
                  <Text style={styles.roleName}>{roleLabels[role.id].name}</Text>
                  <Text style={styles.roleDesc}>{roleLabels[role.id].desc}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <AppButton
          title={t('continue')}
          onPress={handleContinue}
          disabled={!selectedRole}
          style={styles.button}
          textStyle={styles.buttonText}
        />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  inner: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 28,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.gray900,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 15,
    color: colors.gray600,
  },
  list: {
    gap: 14,
    marginBottom: 28,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
    padding: 20,
    borderRadius: radii.lg,
    borderWidth: 2,
  },
  cardSelected: {
    borderColor: colors.green600,
    backgroundColor: colors.green50,
  },
  cardDefault: {
    borderColor: colors.gray200,
    backgroundColor: colors.white,
  },
  iconBox: {
    padding: 12,
    borderRadius: radii.md,
  },
  roleInfo: {
    flex: 1,
  },
  roleName: {
    fontSize: 19,
    fontWeight: '600',
    color: colors.gray900,
    marginBottom: 4,
  },
  roleDesc: {
    fontSize: 14,
    color: colors.gray600,
  },
  button: {
    paddingVertical: 18,
  },
  buttonText: {
    fontSize: 17,
  },
});
