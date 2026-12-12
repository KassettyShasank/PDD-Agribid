import React, { useState } from 'react';
import { Image, ImageResizeMode, ImageStyle, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { ImageOff } from 'lucide-react-native';
import { colors } from '../../theme';

interface ImageWithFallbackProps {
  uri: string;
  style?: StyleProp<ImageStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  resizeMode?: ImageResizeMode;
}

export const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({
  uri,
  style,
  containerStyle,
  resizeMode = 'cover',
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError || !uri) {
    return (
      <View style={[styles.fallback, containerStyle, style]}>
        <ImageOff size={32} color={colors.gray400} />
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={style}
      resizeMode={resizeMode}
      onError={() => setHasError(true)}
    />
  );
};

const styles = StyleSheet.create({
  fallback: {
    backgroundColor: colors.gray100,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
