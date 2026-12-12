import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CheckCircle, Sparkles } from 'lucide-react-native';
import { AppButton, AppCard, ConfettiBurst } from '../components/ui';
import { RootStackParamList } from '../navigation/types';
import { colors, radii, shadows } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'SuccessSale'>;

export default function SuccessSaleScreen({ navigation, route }: Props) {
  const mode = route.params?.mode || 'sale';
  const cropName = route.params?.cropName || 'Crop Listing';
  const amount = route.params?.amount || 0;
  const dealerName = route.params?.dealerName || 'Dealer';
  const dealerId = route.params?.dealerId;
  const pickupDate = route.params?.pickupDate || 'Scheduled';
  const insets = useSafeAreaInsets();

  const isBidMode = mode === 'bid';

  return (
    <LinearGradient
      colors={[colors.green50, colors.emerald50, colors.teal50]}
      style={[
        styles.container,
        {
          paddingTop: Math.max(insets.top, 24),
          paddingBottom: Math.max(insets.bottom, 24),
        },
      ]}
    >
      <ConfettiBurst active />

      <View style={[styles.card, shadows.lg]}>
        <LinearGradient
          colors={[colors.green500, colors.emerald600]}
          style={styles.badgeCircle}
        >
          <CheckCircle size={72} color={colors.white} strokeWidth={2.5} />
          <Sparkles
            size={22}
            color={colors.yellow400}
            style={styles.sparkTop}
          />
          <Sparkles
            size={18}
            color={colors.yellow300}
            style={styles.sparkBottom}
          />
        </LinearGradient>

        <Text style={styles.title}>
          {isBidMode ? 'Bid Placed! 🎉' : 'Deal Completed! 🎉'}
        </Text>
        <Text style={styles.subtitle}>
          {isBidMode
            ? 'Your bid has been submitted to the farmer.'
            : 'Congratulations! Your crop has been successfully sold.'}
        </Text>
        <Text style={styles.amount}>₹{amount.toLocaleString()}</Text>

        <AppCard style={styles.summaryCard} elevation="none">
          <View style={styles.summaryRow}>
            <Text style={styles.summaryKey}>Crop</Text>
            <Text style={styles.summaryVal}>{cropName}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryKey}>Buyer</Text>
            <Text style={styles.summaryVal}>{dealerName}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryKey}>Pickup Date</Text>
            <Text style={styles.summaryVal}>{pickupDate}</Text>
          </View>
        </AppCard>

        <View style={styles.actions}>
          {!isBidMode ? (
            <AppButton
              title="Rate Dealer"
              onPress={() =>
                navigation.navigate('Feedback', { dealerId, dealerName })
              }
            />
          ) : null}
          <AppButton
            title="Back to Dashboard"
            variant={isBidMode ? 'primary' : 'outline'}
            onPress={() =>
              navigation.reset({
                index: 0,
                routes: [
                  { name: isBidMode ? 'DealerDashboard' : 'FarmerDashboard' },
                ],
              })
            }
          />
        </View>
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
    padding: 28,
    alignItems: 'center',
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
  },
  badgeCircle: {
    width: 116,
    height: 116,
    borderRadius: 58,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    position: 'relative',
  },
  sparkTop: {
    position: 'absolute',
    top: 10,
    right: 18,
  },
  sparkBottom: {
    position: 'absolute',
    bottom: 14,
    left: 14,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.gray900,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    color: colors.gray600,
    textAlign: 'center',
    marginBottom: 8,
  },
  amount: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.green600,
    marginBottom: 20,
  },
  summaryCard: {
    width: '100%',
    backgroundColor: colors.gray50,
    gap: 10,
    marginBottom: 24,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryKey: {
    fontSize: 14,
    color: colors.gray600,
  },
  summaryVal: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray900,
  },
  actions: {
    width: '100%',
    gap: 12,
  },
});
