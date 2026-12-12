import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Check } from 'lucide-react-native';
import { AppButton } from '../components/ui';
import { useApp } from '../context/AppContext';
import { Language } from '../data/mockData';
import { RootStackParamList } from '../navigation/types';
import { colors, radii } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'LanguageSelection'>;

const languages: { code: Language; name: string; nativeName: string }[] = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिंदी' },
];

export default function LanguageSelectionScreen({ navigation }: Props) {
  const { language, setLanguage, user, t } = useApp();
  const insets = useSafeAreaInsets();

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
          <Text style={styles.title}>{t('selectLanguage')}</Text>
          <Text style={styles.subtitle}>{t('chooseLanguage')}</Text>
        </View>

        <View style={styles.list}>
          {languages.map((lang) => {
            const selected = language === lang.code;
            return (
              <TouchableOpacity
                key={lang.code}
                activeOpacity={0.85}
                onPress={() => setLanguage(lang.code)}
                style={[
                  styles.option,
                  selected ? styles.optionSelected : styles.optionDefault,
                ]}
              >
                <View>
                  <Text style={styles.nativeName}>{lang.nativeName}</Text>
                  <Text style={styles.englishName}>{lang.name}</Text>
                </View>
                {selected ? (
                  <View style={styles.checkCircle}>
                    <Check size={18} color={colors.white} />
                  </View>
                ) : null}
              </TouchableOpacity>
            );
          })}
        </View>

        <AppButton
          title={t('continue')}
          onPress={() =>
            user ? navigation.goBack() : navigation.navigate('RoleSelection')
          }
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
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderRadius: radii.lg,
    borderWidth: 2,
  },
  optionSelected: {
    borderColor: colors.green600,
    backgroundColor: colors.green50,
  },
  optionDefault: {
    borderColor: colors.gray200,
    backgroundColor: colors.white,
  },
  nativeName: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.gray900,
  },
  englishName: {
    fontSize: 14,
    color: colors.gray500,
    marginTop: 2,
  },
  checkCircle: {
    width: 32,
    height: 32,
    borderRadius: radii.full,
    backgroundColor: colors.green600,
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    paddingVertical: 18,
  },
  buttonText: {
    fontSize: 17,
  },
});
