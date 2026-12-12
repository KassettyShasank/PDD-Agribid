import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { colors, radii, shadows } from '../../theme';

type ButtonVariant = 'primary' | 'blue' | 'outline' | 'ghost' | 'dangerOutline';

interface AppButtonProps {
  title?: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
  children?: React.ReactNode;
}

export const AppButton: React.FC<AppButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  leftIcon,
  rightIcon,
  style,
  textStyle,
  children,
}) => {
  const isOutline = variant === 'outline' || variant === 'dangerOutline';
  const isGhost = variant === 'ghost';

  const bgColor =
    variant === 'primary'
      ? colors.green600
      : variant === 'blue'
      ? colors.blue600
      : variant === 'outline'
      ? colors.white
      : variant === 'dangerOutline'
      ? colors.white
      : 'transparent';

  const borderColor =
    variant === 'outline'
      ? colors.gray200
      : variant === 'dangerOutline'
      ? colors.red200
      : 'transparent';

  const labelColor =
    variant === 'primary' || variant === 'blue'
      ? colors.white
      : variant === 'dangerOutline'
      ? colors.red600
      : colors.gray900;

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.base,
        {
          backgroundColor: bgColor,
          borderColor,
          borderWidth: isOutline ? 1 : 0,
        },
        !isGhost && !isOutline ? shadows.sm : null,
        disabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={labelColor} />
      ) : (
        <View style={styles.content}>
          {leftIcon ? <View style={styles.iconLeft}>{leftIcon}</View> : null}
          {children ?? (
            <Text style={[styles.text, { color: labelColor }, textStyle]}>{title}</Text>
          )}
          {rightIcon ? <View style={styles.iconRight}>{rightIcon}</View> : null}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.md,
    paddingVertical: 15,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
  },
  disabled: {
    opacity: 0.5,
  },
});
