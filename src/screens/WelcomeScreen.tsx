import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton, ImageWithFallback } from '../components/ui';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { colors, radii } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1560493676-04071c5f467b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZ3JpY3VsdHVyZSUyMGZhcm0lMjBmaWVsZCUyMGNyb3BzfGVufDF8fHx8MTc4MTExNjk0Mnww&ixlib=rb-4.1.0&q=80&w=1080';

export default function WelcomeScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { t } = useApp();

  return (
    <View style={styles.container}>
      <View style={styles.heroWrap}>
        <ImageWithFallback uri={HERO_IMAGE} style={styles.heroImage} />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.3)', 'rgba(0,0,0,0.7)']}
          style={StyleSheet.absoluteFill}
        />
      </View>

      <View
        style={[
          styles.sheet,
          { paddingBottom: Math.max(insets.bottom, 24) + 12 },
        ]}
      >
        <Text style={styles.title}>{t('welcomeTitle')}</Text>
        <Text style={styles.subtitle}>{t('welcomeSubtitle')}</Text>
        <AppButton
          title={t('getStarted')}
          onPress={() => navigation.navigate('Onboarding')}
          style={styles.button}
          textStyle={styles.buttonText}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  heroWrap: {
    flex: 1,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radii.xxl + 4,
    borderTopRightRadius: radii.xxl + 4,
    marginTop: -28,
    paddingHorizontal: 28,
    paddingTop: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.gray900,
    textAlign: 'center',
    marginBottom: 12,
    lineHeight: 36,
  },
  subtitle: {
    fontSize: 15,
    color: colors.gray600,
    textAlign: 'center',
    marginBottom: 28,
    lineHeight: 22,
  },
  button: {
    paddingVertical: 18,
  },
  buttonText: {
    fontSize: 17,
  },
});
