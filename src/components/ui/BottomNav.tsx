import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme';

export interface BottomNavItem {
  key: string;
  label: string;
  icon: (color: string) => React.ReactNode;
  onPress: () => void;
  active?: boolean;
  danger?: boolean;
}

interface BottomNavProps {
  items: BottomNavItem[];
  activeColor?: string;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  items,
  activeColor = colors.green600,
}) => {
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, 12);

  return (
    <View style={[styles.container, { paddingBottom: bottomPad }]}>
      {items.map((item) => {
        const color = item.active
          ? activeColor
          : item.danger
          ? colors.gray600
          : colors.gray600;
        return (
          <TouchableOpacity
            key={item.key}
            onPress={item.onPress}
            activeOpacity={0.75}
            style={styles.item}
          >
            {item.icon(color)}
            <Text
              style={[
                styles.label,
                { color, fontWeight: item.active ? '600' : '400' },
              ]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.gray200,
    paddingTop: 12,
    paddingHorizontal: 16,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  label: {
    fontSize: 12,
  },
});
