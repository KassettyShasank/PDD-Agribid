import React from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { colors, radii } from '../../theme';

interface AppInputProps extends TextInputProps {
  label?: string;
  leftIcon?: React.ReactNode;
  containerStyle?: ViewStyle;
  error?: string;
}

export const AppInput: React.FC<AppInputProps> = ({
  label,
  leftIcon,
  containerStyle,
  error,
  multiline,
  style,
  ...rest
}) => {
  return (
    <View style={containerStyle}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View
        style={[
          styles.inputWrap,
          multiline ? styles.multilineWrap : null,
          error ? styles.errorBorder : null,
        ]}
      >
        {leftIcon ? (
          <View style={[styles.iconWrap, multiline ? styles.iconMultiline : null]}>
            {leftIcon}
          </View>
        ) : null}
        <TextInput
          placeholderTextColor={colors.gray400}
          multiline={multiline}
          textAlignVertical={multiline ? 'top' : 'center'}
          style={[
            styles.input,
            multiline ? styles.multilineInput : null,
            style,
          ]}
          {...rest}
        />
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray900,
    marginBottom: 8,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F3F5',
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.gray200,
    paddingHorizontal: 12,
    minHeight: 48,
  },
  multilineWrap: {
    alignItems: 'flex-start',
    paddingVertical: 12,
    minHeight: 108,
  },
  errorBorder: {
    borderColor: colors.red500,
  },
  iconWrap: {
    marginRight: 10,
  },
  iconMultiline: {
    marginTop: 2,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: colors.gray900,
    paddingVertical: 10,
  },
  multilineInput: {
    minHeight: 84,
    paddingVertical: 0,
  },
  errorText: {
    fontSize: 12,
    color: colors.red600,
    marginTop: 6,
  },
});
