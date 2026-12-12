import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CheckCircle, Sparkles } from 'lucide-react-native';
import { AppButton, ProgressBar } from '../components/ui';
import { RootStackParamList } from '../navigation/types';
import { colors, radii, shadows } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'AICropAnalysis'>;

const stepsList = [
  { threshold: 20, label: 'Scanning crop images...' },
  { threshold: 40, label: 'Detecting defects and diseases...' },
  { threshold: 60, label: 'Analyzing color and freshness...' },
  { threshold: 80, label: 'Calculating quality score...' },
];

export default function AICropAnalysisScreen({ navigation, route }: Props) {
  const cropData = route.params;
  const [progress, setProgress] = useState(0);
  const [analyzing, setAnalyzing] = useState(true);
  const spinAnim = useRef(new Animated.Value(0)).current;
  const insets = useSafeAreaInsets();

  const qualityScore = 92;
  const grade = 'A';

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 2000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    loop.start();

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setAnalyzing(false);
          loop.stop();
          return 100;
        }
        return prev + 10;
      });
    }, 300);

    return () => {
      clearInterval(interval);
      loop.stop();
    };
  }, [spinAnim]);

  const spin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <LinearGradient
      colors={[colors.purple50, colors.pink50]}
      style={[
        styles.container,
        {
          paddingTop: Math.max(insets.top, 24),
          paddingBottom: Math.max(insets.bottom, 24),
        },
      ]}
    >
      <View style={[styles.card, shadows.lg]}>
        <View style={styles.header}>
          <Animated.View
            style={[
              styles.iconWrap,
              analyzing ? { transform: [{ rotate: spin }] } : undefined,
            ]}
          >
            <LinearGradient
              colors={[colors.purple600, colors.pink600]}
              style={styles.iconGrad}
            >
              <Sparkles size={38} color={colors.white} />
            </LinearGradient>
          </Animated.View>

          <Text style={styles.title}>
            {analyzing ? 'AI Quality Analysis' : 'Analysis Complete!'}
          </Text>
          <Text style={styles.subtitle}>
            {analyzing ? 'Analyzing your crop quality...' : 'Your crop has been analyzed'}
          </Text>
        </View>

        {analyzing ? (
          <View style={styles.progressSection}>
            <ProgressBar
              value={progress}
              height={12}
              fillColor={colors.purple600}
              trackColor={colors.gray200}
            />
            <View style={styles.stepsList}>
              {stepsList.map((s) => (
                <View
                  key={s.label}
                  style={[
                    styles.stepRow,
                    { opacity: progress > s.threshold ? 1 : 0.25 },
                  ]}
                >
                  <CheckCircle size={16} color={colors.green600} />
                  <Text style={styles.stepText}>{s.label}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : (
          <View style={styles.resultSection}>
            <LinearGradient
              colors={[colors.green50, colors.emerald50]}
              style={styles.gradeCard}
            >
              <Text style={styles.gradeLabel}>Quality Grade</Text>
              <Text style={styles.gradeVal}>{grade}</Text>
              <View style={styles.scoreRow}>
                <Text style={styles.scoreLabel}>Quality Score:</Text>
                <Text style={styles.scoreVal}>{qualityScore}/100</Text>
              </View>
            </LinearGradient>

            <View style={styles.metrics}>
              <View style={styles.metricRow}>
                <Text style={styles.metricKey}>Freshness</Text>
                <Text style={styles.metricVal}>Excellent</Text>
              </View>
              <View style={styles.metricRow}>
                <Text style={styles.metricKey}>Color Quality</Text>
                <Text style={styles.metricVal}>Very Good</Text>
              </View>
              <View style={styles.metricRow}>
                <Text style={styles.metricKey}>Defects</Text>
                <Text style={styles.metricVal}>None Detected</Text>
              </View>
            </View>

            <AppButton
              title="Continue"
              onPress={() =>
                navigation.navigate('CropDetailsPreview', {
                  ...cropData,
                  qualityScore,
                  qualityGrade: grade,
                })
              }
              style={styles.continueBtn}
            />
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
    padding: 28,
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  iconWrap: {
    marginBottom: 14,
  },
  iconGrad: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.gray900,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
    color: colors.gray600,
  },
  progressSection: {
    gap: 20,
  },
  stepsList: {
    gap: 12,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepText: {
    fontSize: 14,
    color: colors.gray600,
  },
  resultSection: {
    gap: 20,
  },
  gradeCard: {
    borderRadius: radii.lg,
    borderWidth: 2,
    borderColor: colors.green200,
    padding: 20,
    alignItems: 'center',
  },
  gradeLabel: {
    fontSize: 13,
    color: colors.gray600,
    marginBottom: 6,
  },
  gradeVal: {
    fontSize: 56,
    fontWeight: '700',
    color: colors.green600,
    marginBottom: 8,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  scoreLabel: {
    fontSize: 14,
    color: colors.gray600,
  },
  scoreVal: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.gray900,
  },
  metrics: {
    gap: 10,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metricKey: {
    fontSize: 14,
    color: colors.gray600,
  },
  metricVal: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray900,
  },
  continueBtn: {
    paddingVertical: 16,
  },
});
