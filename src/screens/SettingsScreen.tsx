import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Bell,
  ChevronRight,
  Globe,
  HelpCircle,
  LogOut,
  Shield,
} from 'lucide-react-native';
import { AppCard, AppHeader } from '../components/ui';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

export default function SettingsScreen({ navigation, route }: Props) {
  const { language, logout, t } = useApp();
  const [pushEnabled, setPushEnabled] = useState(true);
  const section = route.params?.section || 'main';

  const handleLogout = () => {
    logout();
    navigation.reset({ index: 0, routes: [{ name: 'Splash' }] });
  };

  return (
    <View style={styles.container}>
      <AppHeader
        title={
          section === 'privacy'
            ? t('privacySettings')
            : section === 'help'
            ? t('helpSupport')
            : t('settings')
        }
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scroll}>
        <View>
          <Text style={styles.groupTitle}>{t('preferences')}</Text>
          <AppCard style={styles.groupCard}>
            <TouchableOpacity
              onPress={() => navigation.navigate('LanguageSelection')}
              style={[styles.row, styles.rowBorder]}
            >
              <View style={styles.rowLeft}>
                <View style={styles.iconCircle}>
                  <Globe size={18} color={colors.gray600} />
                </View>
                <Text style={styles.rowLabel}>{t('languageLabel')}</Text>
              </View>
              <View style={styles.rowRight}>
                <Text style={styles.rowValue}>{language.toUpperCase()}</Text>
                <ChevronRight size={18} color={colors.gray400} />
              </View>
            </TouchableOpacity>

            <View style={styles.row}>
              <View style={styles.rowLeft}>
                <View style={styles.iconCircle}>
                  <Bell size={18} color={colors.gray600} />
                </View>
                <Text style={styles.rowLabel}>{t('notifications')}</Text>
              </View>
              <Switch
                value={pushEnabled}
                onValueChange={setPushEnabled}
                trackColor={{ false: colors.gray300, true: colors.green500 }}
                thumbColor={colors.white}
              />
            </View>
          </AppCard>
        </View>

        <View>
          <Text style={styles.groupTitle}>Security</Text>
          <AppCard style={styles.groupCard}>
            <TouchableOpacity
              onPress={() =>
                Alert.alert(
                  'Privacy Settings',
                  'Your profile and Aadhaar verification documents are encrypted and shared only with verified counterparties.'
                )
              }
              style={styles.row}
            >
              <View style={styles.rowLeft}>
                <View style={styles.iconCircle}>
                  <Shield size={18} color={colors.gray600} />
                </View>
                <Text style={styles.rowLabel}>{t('privacySettings')}</Text>
              </View>
              <ChevronRight size={18} color={colors.gray400} />
            </TouchableOpacity>
          </AppCard>
        </View>

        <View>
          <Text style={styles.groupTitle}>Support</Text>
          <AppCard style={styles.groupCard}>
            <TouchableOpacity
              onPress={() =>
                Alert.alert(
                  'Help & Support',
                  'Need assistance with bidding or crop verification? Reach AgriBid Farmer Support at 1800-AGRIBID.'
                )
              }
              style={styles.row}
            >
              <View style={styles.rowLeft}>
                <View style={styles.iconCircle}>
                  <HelpCircle size={18} color={colors.gray600} />
                </View>
                <Text style={styles.rowLabel}>{t('helpSupport')}</Text>
              </View>
              <ChevronRight size={18} color={colors.gray400} />
            </TouchableOpacity>
          </AppCard>
        </View>

        <AppCard style={styles.logoutCard}>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutRow}>
            <View style={styles.logoutIcon}>
              <LogOut size={18} color={colors.red600} />
            </View>
            <Text style={styles.logoutText}>{t('logout')}</Text>
          </TouchableOpacity>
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
    gap: 20,
  },
  groupTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.gray600,
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  groupCard: {
    padding: 0,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.gray100,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.gray100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.gray900,
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rowValue: {
    fontSize: 14,
    color: colors.gray600,
  },
  logoutCard: {
    padding: 0,
    borderColor: colors.red200,
  },
  logoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
  },
  logoutIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.red100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.red600,
  },
});
