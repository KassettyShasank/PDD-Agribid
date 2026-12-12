import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Star } from 'lucide-react-native';
import { AppButton, AppCard, AppHeader, AppInput } from '../components/ui';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { api } from '../services/api';
import { colors } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Feedback'>;

export default function FeedbackScreen({ navigation, route }: Props) {
  const { user, t } = useApp();
  const dealerId = route.params?.dealerId || '5';
  const dealerName = route.params?.dealerName || 'Dealer';
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const getRatingLabel = (val: number) => {
    switch (val) {
      case 5:
        return 'Excellent! 🌟';
      case 4:
        return 'Great! 👍';
      case 3:
        return 'Good! 😊';
      case 2:
        return 'Fair 😐';
      case 1:
        return 'Poor 😞';
      default:
        return '';
    }
  };

  const handleSubmit = async () => {
    if (rating === 0) return;
    setSubmitting(true);
    try {
      await api.submitReview({
        reviewerId: user?.id || '1',
        targetUserId: dealerId,
        rating,
        comment: comment.trim() || undefined,
      });
    } finally {
      setSubmitting(false);
      navigation.reset({
        index: 0,
        routes: [{ name: 'FarmerDashboard' }],
      });
    }
  };

  return (
    <View style={styles.container}>
      <AppHeader
        title={t('rateExperience')}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <AppCard style={styles.card} elevation="md">
          <View style={styles.header}>
            <Text style={styles.title}>How was your experience?</Text>
            <Text style={styles.subtitle}>
              Rate your transaction with {dealerName}
            </Text>
          </View>

          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((star) => {
              const filled = star <= rating;
              return (
                <TouchableOpacity
                  key={star}
                  onPress={() => setRating(star)}
                  activeOpacity={0.8}
                  style={styles.starBtn}
                >
                  <Star
                    size={42}
                    color={filled ? colors.yellow400 : colors.gray300}
                    fill={filled ? colors.yellow400 : 'transparent'}
                  />
                </TouchableOpacity>
              );
            })}
          </View>

          {rating > 0 ? (
            <Text style={styles.ratingLabel}>{getRatingLabel(rating)}</Text>
          ) : null}

          <AppInput
            label="Share your experience (optional)"
            placeholder="Tell us about your experience with this dealer..."
            multiline
            value={comment}
            onChangeText={setComment}
          />

          <AppButton
            title={t('submitFeedback')}
            loading={submitting}
            disabled={rating === 0}
            onPress={() => void handleSubmit()}
            style={styles.submitBtn}
          />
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
  },
  card: {
    padding: 24,
    gap: 20,
  },
  header: {
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.gray900,
    marginBottom: 6,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: colors.gray600,
    textAlign: 'center',
  },
  starsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  starBtn: {
    padding: 4,
  },
  ratingLabel: {
    fontSize: 19,
    fontWeight: '600',
    color: colors.gray900,
    textAlign: 'center',
  },
  submitBtn: {
    paddingVertical: 16,
  },
});
