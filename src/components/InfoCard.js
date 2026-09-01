import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { radius, shadow, spacing } from '../utils/theme';
import { useTheme } from '../store/ThemeContext';

export default function InfoCard({ label, value, helper, tone = 'info', style, icon }) {
  const { palette } = useTheme();
  const styles = useMemo(() => createStyles(tone, palette), [tone, palette]);

  const defaultIcon = {
    info: 'stats-chart',
    warning: 'time',
    success: 'checkmark-circle',
    danger: 'alert-circle',
    default: 'information-circle',
  }[tone] || 'information-circle';

  return (
    <View style={[styles.container, style]}>
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Ionicons name={icon || defaultIcon} size={18} color={styles.iconColor} />
        </View>
        {helper ? <Text style={styles.helper}>{helper}</Text> : null}
      </View>

      <View style={styles.content}>
        <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit>
          {value}
        </Text>
        <Text style={styles.label} numberOfLines={1}>
          {label}
        </Text>
      </View>
    </View>
  );
}

const createStyles = (tone, palette) => {
  const colors = {
    info: { icon: palette.primary, bg: '#EFF6FF' },
    warning: { icon: palette.warning, bg: '#FFFBEB' },
    success: { icon: palette.secondary, bg: '#ECFDF5' },
    danger: { icon: palette.danger, bg: '#FEF2F2' },
    default: { icon: palette.muted, bg: '#F1F5F9' },
  }[tone] || { icon: palette.muted, bg: '#F1F5F9' };

  return StyleSheet.create({
    container: {
      backgroundColor: palette.card,
      borderRadius: radius.lg,
      padding: spacing(2),
      ...shadow.sm,
      borderWidth: 1,
      borderColor: palette.border,
      justifyContent: 'space-between',
      minHeight: 90,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: spacing(1.5),
    },
    iconContainer: {
      width: 36,
      height: 36,
      borderRadius: radius.md,
      backgroundColor: colors.bg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    iconColor: colors.icon,
    value: {
      fontSize: 22,
      fontWeight: '800',
      color: palette.text,
      letterSpacing: -0.5,
    },
    label: {
      fontSize: 12,
      fontWeight: '600',
      color: palette.muted,
      marginTop: spacing(0.5),
    },
    helper: {
      fontSize: 10,
      fontWeight: '700',
      color: colors.icon,
      backgroundColor: colors.bg,
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 4,
      overflow: 'hidden',
    },
  });
};
