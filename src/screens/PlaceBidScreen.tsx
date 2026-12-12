import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Calendar as CalendarIcon, Check, DollarSign } from 'lucide-react-native';
import { AppButton, AppCard, AppHeader, AppInput } from '../components/ui';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { colors, radii } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'PlaceBid'>;

export default function PlaceBidScreen({ navigation, route }: Props) {
  const { id, existingBid } = route.params;
  const { crops, addBid, updateBid, user, t } = useApp();
  const crop = crops.find((c) => c.id === id);

  const [amount, setAmount] = useState(
    existingBid ? String(existingBid.amount) : ''
  );
  const [pickupDate, setPickupDate] = useState<Date | null>(() => {
    if (!existingBid?.pickupDate) return null;
    const parsed = new Date(existingBid.pickupDate);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  });
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upcomingDates = useMemo(() => {
    const base = new Date();
    return Array.from({ length: 14 }, (_, idx) => {
      const d = new Date(base);
      d.setDate(base.getDate() + idx + 1);
      return d;
    });
  }, []);

  if (!crop) {
    return (
      <View style={styles.container}>
        <AppHeader
          title="Place Your Bid"
          variant="blue"
          onBack={() => navigation.goBack()}
        />
        <View style={styles.centerEmpty}>
          <Text style={styles.datePlaceholder}>Crop not found</Text>
        </View>
      </View>
    );
  }

  const formatDisplay = (d: Date) =>
    d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  const formatIso = (d: Date) => d.toISOString().split('T')[0];

  const parsedAmount = parseInt(amount || '0', 10);
  const isAmountInvalid = Boolean(amount) && parsedAmount < crop.minPrice;

  const handleSubmitBid = async () => {
    if (!amount || !pickupDate || parsedAmount < crop.minPrice) return;
    if (!user?.id) {
      setError('Please sign in as a dealer before placing a bid.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const isoDate = formatIso(pickupDate);
      if (existingBid) {
        await updateBid(crop.id, existingBid.id, parsedAmount, isoDate);
      } else {
        await addBid(crop.id, {
          id: Date.now().toString(),
          dealerId: user.id,
          dealerName: user.name,
          dealerRating: user.rating || 0,
          amount: parsedAmount,
          pickupDate: isoDate,
          timestamp: new Date(),
          trustScore: 85,
        });
      }
      navigation.navigate('SuccessSale', {
        mode: 'bid',
        cropName: `${crop.name} (${crop.quantity} ${crop.unit})`,
        amount: parsedAmount,
        dealerName: user.name,
        dealerId: user.id,
        pickupDate: formatDisplay(pickupDate),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit bid');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <AppHeader
        title={existingBid ? t('updateYourBid') : t('placeYourBid')}
        subtitle={`${crop.name} - ${crop.quantity} ${crop.unit}`}
        variant="blue"
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <AppCard style={styles.minCard}>
          <Text style={styles.minLabel}>Minimum Price Required</Text>
          <Text style={styles.minValue}>₹{crop.minPrice.toLocaleString()}</Text>
        </AppCard>

        <AppCard style={styles.formCard} elevation="md">
          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <AppInput
            label="Your Bid Amount"
            placeholder="Enter your bid amount"
            keyboardType="numeric"
            value={amount}
            onChangeText={setAmount}
            leftIcon={<DollarSign size={18} color={colors.gray400} />}
            error={
              isAmountInvalid
                ? `Bid must be at least ₹${crop.minPrice.toLocaleString()}`
                : undefined
            }
          />

          <View>
            <Text style={styles.label}>{t('preferredPickupDate')}</Text>
            <TouchableOpacity
              onPress={() => setShowDatePicker(true)}
              style={styles.dateTrigger}
              activeOpacity={0.85}
            >
              <CalendarIcon size={18} color={colors.gray600} />
              <Text
                style={
                  pickupDate ? styles.dateText : styles.datePlaceholder
                }
              >
                {pickupDate ? formatDisplay(pickupDate) : 'Select pickup date'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.summaryBox}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Crop</Text>
              <Text style={styles.summaryVal}>{crop.name}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Quantity</Text>
              <Text style={styles.summaryVal}>
                {crop.quantity} {crop.unit}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Quality Grade</Text>
              <Text style={styles.summaryVal}>{crop.qualityGrade}</Text>
            </View>
            {parsedAmount > 0 ? (
              <>
                <View style={styles.divider} />
                <View style={styles.summaryRow}>
                  <Text style={styles.yourBidLabel}>Your Bid</Text>
                  <Text style={styles.yourBidVal}>
                    ₹{parsedAmount.toLocaleString()}
                  </Text>
                </View>
              </>
            ) : null}
          </View>

          <AppButton
            title={existingBid ? t('updateYourBid') : t('submitBid')}
            variant="blue"
            loading={submitting}
            onPress={handleSubmitBid}
            disabled={!amount || !pickupDate || parsedAmount < crop.minPrice}
            style={styles.submitBtn}
          />
        </AppCard>
      </ScrollView>

      <Modal
        visible={showDatePicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDatePicker(false)}
      >
        <Pressable
          style={styles.backdrop}
          onPress={() => setShowDatePicker(false)}
        >
          <Pressable style={styles.modalSheet} onPress={() => {}}>
            <Text style={styles.modalTitle}>Select Pickup Date</Text>
            <ScrollView style={styles.dateList}>
              {upcomingDates.map((d) => {
                const selected =
                  pickupDate && formatIso(pickupDate) === formatIso(d);
                return (
                  <TouchableOpacity
                    key={formatIso(d)}
                    style={[styles.dateItem, selected && styles.dateItemSelected]}
                    onPress={() => {
                      setPickupDate(d);
                      setShowDatePicker(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.dateItemText,
                        selected && styles.dateItemTextSelected,
                      ]}
                    >
                      {formatDisplay(d)}
                    </Text>
                    {selected ? <Check size={18} color={colors.blue600} /> : null}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray50,
  },
  centerEmpty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    padding: 20,
    gap: 18,
  },
  minCard: {
    backgroundColor: colors.blue50,
    borderColor: colors.blue200,
    padding: 16,
  },
  minLabel: {
    fontSize: 13,
    color: colors.blue700,
    marginBottom: 4,
  },
  minValue: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.blue900,
  },
  formCard: {
    padding: 20,
    gap: 18,
  },
  errorBox: {
    backgroundColor: colors.red50,
    borderWidth: 1,
    borderColor: colors.red200,
    borderRadius: radii.md,
    padding: 12,
  },
  errorText: {
    color: colors.red600,
    fontSize: 13,
    fontWeight: '500',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray900,
    marginBottom: 8,
  },
  dateTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: colors.gray200,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    height: 52,
    backgroundColor: colors.white,
  },
  dateText: {
    fontSize: 15,
    color: colors.gray900,
  },
  datePlaceholder: {
    fontSize: 15,
    color: colors.gray500,
  },
  summaryBox: {
    backgroundColor: colors.gray50,
    borderRadius: radii.md,
    padding: 14,
    gap: 8,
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
  divider: {
    height: 1,
    backgroundColor: colors.gray200,
    marginVertical: 4,
  },
  yourBidLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.gray900,
  },
  yourBidVal: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.blue600,
  },
  submitBtn: {
    paddingVertical: 16,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radii.xxl,
    borderTopRightRadius: radii.xxl,
    padding: 20,
    maxHeight: '55%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.gray900,
    marginBottom: 12,
  },
  dateList: {
    flexGrow: 0,
  },
  dateItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: radii.md,
  },
  dateItemSelected: {
    backgroundColor: colors.blue50,
  },
  dateItemText: {
    fontSize: 16,
    color: colors.gray900,
  },
  dateItemTextSelected: {
    fontWeight: '600',
    color: colors.blue700,
  },
});
