import { Pressable, StyleSheet, Text } from 'react-native';
import { useTheme } from '../store/ThemeContext';
import { radius, spacing } from '../utils/theme';

const variants = (palette) => ({
  primary: {
    background: palette.primary,
    color: '#FFFFFF',
  },
  ghost: {
    background: 'transparent',
    color: palette.primary,
    borderColor: palette.primary,
  },
  secondary: {
    background: palette.secondary,
    color: '#FFFFFF',
  },
});

export default function ActionButton({ label, variant = 'primary', onPress, disabled, style }) {
  const { palette } = useTheme();
  const colors = (variants(palette)[variant]) ?? variants(palette).primary;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: colors.background,
          borderColor: colors.borderColor ?? 'transparent',
          opacity: pressed || disabled ? 0.8 : 1,
        },
        style,
      ]}
      hitSlop={8}
    >
      <Text style={[styles.label, { color: colors.color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: spacing(1.25),
    paddingHorizontal: spacing(2),
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontWeight: '700',
  },
});
