import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, StyleSheet, View } from 'react-native';
import { colors } from '../../theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const CONFETTI_COLORS = [
  colors.green500,
  colors.yellow400,
  colors.blue500,
  colors.purple500,
  colors.pink600,
  colors.orange600,
];

interface ConfettiBurstProps {
  active?: boolean;
}

export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({ active = true }) => {
  const anims = useRef(
    Array.from({ length: 18 }, (_, i) => ({
      progress: new Animated.Value(0),
      xOffset: ((i % 6) - 2.5) * (SCREEN_WIDTH / 7) + (i % 3) * 14,
      yPeak: -(140 + (i % 4) * 55),
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      size: 7 + (i % 3) * 3,
      rotateDir: i % 2 === 0 ? '180deg' : '-180deg',
    }))
  ).current;

  useEffect(() => {
    if (!active) return;
    const animations = anims.map((item, idx) =>
      Animated.timing(item.progress, {
        toValue: 1,
        duration: 1500 + (idx % 4) * 200,
        delay: (idx % 5) * 60,
        useNativeDriver: true,
      })
    );
    Animated.parallel(animations).start();
  }, [active, anims]);

  if (!active) return null;

  return (
    <View pointerEvents="none" style={styles.container}>
      {anims.map((item, idx) => {
        const translateX = item.progress.interpolate({
          inputRange: [0, 1],
          outputRange: [0, item.xOffset],
        });
        const translateY = item.progress.interpolate({
          inputRange: [0, 0.4, 1],
          outputRange: [0, item.yPeak, SCREEN_HEIGHT * 0.35],
        });
        const opacity = item.progress.interpolate({
          inputRange: [0, 0.1, 0.75, 1],
          outputRange: [0, 1, 1, 0],
        });
        const rotate = item.progress.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', item.rotateDir],
        });

        return (
          <Animated.View
            key={idx}
            style={[
              styles.piece,
              {
                width: item.size,
                height: item.size * 1.4,
                backgroundColor: item.color,
                opacity,
                transform: [{ translateX }, { translateY }, { rotate }],
              },
            ]}
          />
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 50,
  },
  piece: {
    position: 'absolute',
    borderRadius: 2,
  },
});
