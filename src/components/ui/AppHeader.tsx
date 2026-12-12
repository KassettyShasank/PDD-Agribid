import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft } from 'lucide-react-native';
import { colors, radii } from '../../theme';

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  variant?: 'green' | 'blue' | 'purple';
  rightSlot?: React.ReactNode;
  bottomSlot?: React.ReactNode;
  style?: ViewStyle;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  title,
  subtitle,
  onBack,
  variant = 'green',
  rightSlot,
  bottomSlot,
  style,
}) => {
  const insets = useSafeAreaInsets();
  const topPadding = Math.max(insets.top, 16) + 12;

  const bgColor =
    variant === 'green'
      ? colors.green600
      : variant === 'blue'
      ? colors.blue600
      : colors.purple600;

  const backBtnBg =
    variant === 'green'
      ? 'rgba(255,255,255,0.16)'
      : variant === 'blue'
      ? 'rgba(255,255,255,0.16)'
      : 'rgba(255,255,255,0.18)';

  const subtitleColor =
    variant === 'green'
      ? colors.green100
      : variant === 'blue'
      ? colors.blue100
      : colors.purple100;

  const content = (
    <View style={[{ paddingTop: topPadding }, styles.inner, style]}>
      <View style={styles.row}>
        {onBack ? (
          <TouchableOpacity
            onPress={onBack}
            activeOpacity={0.75}
            style={[styles.backBtn, { backgroundColor: backBtnBg }]}
          >
            <ArrowLeft size={22} color={colors.white} />
          </TouchableOpacity>
        ) : null}
        <View style={styles.titleWrap}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={[styles.subtitle, { color: subtitleColor }]} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {rightSlot ? <View style={styles.right}>{rightSlot}</View> : null}
      </View>
      {bottomSlot ? <View style={styles.bottom}>{bottomSlot}</View> : null}
    </View>
  );

  if (variant === 'purple') {
    return (
      <LinearGradient
        colors={[colors.purple600, colors.pink600]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        {content}
      </LinearGradient>
    );
  }

  return <View style={{ backgroundColor: bgColor }}>{content}</View>;
};

const styles = StyleSheet.create({
  inner: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  titleWrap: {
    flex: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.white,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  right: {
    marginLeft: 12,
  },
  bottom: {
    marginTop: 16,
  },
});
