import { StyleSheet, Text, View } from 'react-native';
import { radius, spacing } from '../utils/theme';
import { useTheme } from '../store/ThemeContext';

export default function StatusChip({ label, tone = 'default' }) {
  const { palette } = useTheme();
  const toneMap = {
    success: { background: '#DCFCE7', color: palette.secondary },
    info: { background: '#E0F2FE', color: palette.info },
    warning: { background: '#FEF9C3', color: palette.warning },
    danger: { background: '#FEE2E2', color: palette.danger },
    accent: { background: '#FFEAD5', color: palette.accent },
    default: { background: '#F3F4F6', color: palette.muted },
  };

  const colors = toneMap[tone] ?? toneMap.default;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}> 
      <Text style={[styles.label, { color: colors.color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing(1.5),
    paddingVertical: spacing(0.75),
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
  },
});
