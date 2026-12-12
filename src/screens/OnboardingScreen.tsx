import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { AppButton, ImageWithFallback } from '../components/ui';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { colors, radii } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

const slides = [
  {
    image:
      'https://images.unsplash.com/photo-1535379453347-1ffd615e2e08?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYXJtZXIlMjB1cGxvYWRpbmclMjBoYXJ2ZXN0ZWQlMjBjcm9wc3xlbnwxfHx8fDE3ODExMTY5NDJ8MA&ixlib=rb-4.1.0&q=80&w=1080',
    title: 'Upload your crops easily',
    description: 'Simply add photos and details of your harvest in minutes',
  },
  {
    image:
      'https://images.unsplash.com/photo-1642522029691-029b5a432954?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMHBlb3BsZSUyMGJpZGRpbmclMjBhdWN0aW9ufGVufDF8fHx8MTc4MTExNjk0Mnww&ixlib=rb-4.1.0&q=80&w=1080',
    title: 'Dealers compete to offer best price',
    description: 'Multiple verified dealers bid on your crops in real-time',
  },
  {
    image:
      'https://images.unsplash.com/photo-1672380135241-c024f7fbfa13?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYW5kc2hha2UlMjBidXNpbmVzcyUyMGRlYWwlMjBhZ3JlZW1lbnR8ZW58MXx8fHwxNzgxMTE2OTQ2fDA&ixlib=rb-4.1.0&q=80&w=1080',
    title: 'Choose best dealer and sell directly',
    description: 'Select the best offer and complete the sale with confidence',
  },
];

export default function OnboardingScreen({ navigation }: Props) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const insets = useSafeAreaInsets();
  const { t } = useApp();

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide((prev) => prev + 1);
    } else {
      navigation.navigate('LanguageSelection');
    }
  };

  const handlePrev = () => {
    if (currentSlide > 0) {
      setCurrentSlide((prev) => prev - 1);
    }
  };

  const slide = slides[currentSlide];

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: Math.max(insets.top, 12),
          paddingBottom: Math.max(insets.bottom, 20),
        },
      ]}
    >
      <View style={styles.topBar}>
        {currentSlide > 0 ? (
          <TouchableOpacity onPress={handlePrev} style={styles.backBtn}>
            <ChevronLeft size={24} color={colors.gray900} />
          </TouchableOpacity>
        ) : (
          <View style={styles.backPlaceholder} />
        )}
        <TouchableOpacity onPress={() => navigation.navigate('LanguageSelection')}>
          <Text style={styles.skipText}>{t('skip')}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.imageCard}>
        <ImageWithFallback uri={slide.image} style={styles.image} />
      </View>

      <View style={styles.bottomSection}>
        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.description}>{slide.description}</Text>

        <View style={styles.dotsRow}>
          {slides.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                index === currentSlide ? styles.dotActive : styles.dotInactive,
              ]}
            />
          ))}
        </View>

        <AppButton
          title={currentSlide === slides.length - 1 ? t('getStarted') : t('next')}
          onPress={handleNext}
          rightIcon={<ChevronRight size={20} color={colors.white} />}
          style={styles.button}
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  backBtn: {
    padding: 8,
    borderRadius: radii.md,
  },
  backPlaceholder: {
    width: 40,
    height: 40,
  },
  skipText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.gray700,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  imageCard: {
    flex: 1,
    marginHorizontal: 24,
    marginBottom: 24,
    borderRadius: radii.xxl,
    overflow: 'hidden',
    backgroundColor: colors.gray100,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  bottomSection: {
    paddingHorizontal: 28,
    paddingBottom: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.gray900,
    textAlign: 'center',
    marginBottom: 10,
  },
  description: {
    fontSize: 15,
    color: colors.gray600,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 24,
  },
  dot: {
    height: 8,
    borderRadius: radii.full,
  },
  dotActive: {
    width: 32,
    backgroundColor: colors.green600,
  },
  dotInactive: {
    width: 8,
    backgroundColor: colors.gray300,
  },
  button: {
    paddingVertical: 16,
  },
});
