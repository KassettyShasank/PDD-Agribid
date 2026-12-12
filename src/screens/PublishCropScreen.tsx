import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CheckCircle, Rocket } from 'lucide-react-native';
import { AppButton, ConfettiBurst } from '../components/ui';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { colors, radii, shadows } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'PublishCrop'>;

export default function PublishCropScreen({ navigation, route }: Props) {
  const cropData = route.params;
  const [published, setPublished] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { addCrop, user, t } = useApp();
  const spinAnim = useRef(new Animated.Value(0)).current;
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 1800,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    loop.start();

    let active = true;
    const publish = async () => {
      try {
        await addCrop({
          id: Date.now().toString(),
          name: cropData.cropName,
          category: cropData.category,
          quantity: parseInt(cropData.quantity, 10) || 100,
          unit: cropData.unit,
          images: cropData.images || [],
          qualityGrade: cropData.qualityGrade || 'A',
          qualityScore: cropData.qualityScore || 92,
          estimatedPrice: cropData.estimatedPrice || 25000,
          minPrice: cropData.minPrice || 20000,
          farmerId: user?.id || '1',
          farmerName: user?.name || 'Farmer',
          location: user?.farmLocation || 'Not specified',
          status: 'live',
          postedAt: new Date(),
          bids: [],
        });
        if (active) {
          loop.stop();
          setPublished(true);
        }
      } catch (err) {
        if (active) {
          loop.stop();
          setError(
            err instanceof Error ? err.message : 'Failed to save crop to MySQL'
          );
        }
      }
    };

    const timer = setTimeout(() => {
      void publish();
    }, 900);

    return () => {
      active = false;
      clearTimeout(timer);
      loop.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const spin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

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
      <ConfettiBurst active={published} />

      <View style={[styles.card, shadows.lg]}>
        {error ? (
          <View style={styles.center}>
            <Text style={styles.title}>Publish Failed</Text>
            <Text style={styles.subtitle}>{error}</Text>
            <View style={styles.actions}>
              <AppButton
                title="Go Back"
                onPress={() => navigation.goBack()}
              />
            </View>
          </View>
        ) : !published ? (
          <View style={styles.center}>
            <Animated.View
              style={[styles.rocketCircle, { transform: [{ rotate: spin }] }]}
            >
              <Rocket size={38} color={colors.white} />
            </Animated.View>
            <Text style={styles.title}>Publishing Your Crop</Text>
            <Text style={styles.subtitle}>Saving listing to MySQL...</Text>
          </View>
        ) : (
          <View style={styles.center}>
            <View style={styles.checkCircle}>
              <CheckCircle size={56} color={colors.green600} />
            </View>
            <Text style={styles.successTitle}>{t('cropPublished')}</Text>
            <Text style={styles.subtitle}>
              Your {cropData.cropName} is now live and dealers can start bidding
            </Text>

            <View style={styles.actions}>
              <AppButton
                title={t('goToDashboard')}
                onPress={() =>
                  navigation.reset({
                    index: 0,
                    routes: [{ name: 'FarmerDashboard' }],
                  })
                }
              />
              <AppButton
                title={t('addAnotherCrop')}
                variant="outline"
                onPress={() => navigation.replace('AddCrop')}
              />
            </View>
          </View>
        )}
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
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.xxl,
    padding: 32,
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
  },
  center: {
    alignItems: 'center',
  },
  rocketCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.green600,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  checkCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.green100,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.gray900,
    marginBottom: 8,
    textAlign: 'center',
  },
  successTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.gray900,
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    color: colors.gray600,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  actions: {
    width: '100%',
    gap: 12,
  },
});
