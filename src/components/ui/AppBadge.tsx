import React from 'react';
import { StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import { colors, radii } from '../../theme';

type BadgeVariant =
  | 'green'
  | 'greenSolid'
  | 'blue'
  | 'blueSolid'
  | 'purple'
  | 'red'
  | 'secondary';

interface AppBadgeProps {
  label: string;
  variant?: BadgeVariant;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

const variantMap: Record<BadgeVariant, { bg: string; text: string }> = {
  green: { bg: colors.green100, text: colors.green800 },
  greenSolid: { bg: colors.green600, text: colors.white },
  blue: { bg: colors.blue100, text: colors.blue700 },
  blueSolid: { bg: colors.blue600, text: colors.white },
  purple: { bg: colors.purple100, text: colors.purple700 },
  red: { bg: colors.red600, text: colors.white },
  secondary: { bg: colors.gray100, text: colors.gray700 },
};

export const AppBadge: React.FC<AppBadgeProps> = ({
  label,
  variant = 'secondary',
  style,
  textStyle,
}) => {
  const scheme = variantMap[variant];
  return (
    <View style={[styles.badge, { backgroundColor: scheme.bg }, style]}>
      <Text style={[styles.text, { color: scheme.text }, textStyle]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.full,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
});
