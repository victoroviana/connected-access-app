import { StyleSheet, Text, View } from 'react-native';
import StatusChip from './StatusChip';
import { radius, shadow, spacing, typography } from '../utils/theme';
import { useThemedStyles } from '../hooks/useThemedStyles';

const createStyles = (palette) =>
  StyleSheet.create({
    container: {
      backgroundColor: palette.card,
      borderRadius: radius.lg,
      padding: spacing(2),
      ...shadow.card,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: spacing(2),
    },
    greeting: {
      fontSize: typography.subtitle,
      fontWeight: '700',
      color: palette.text,
    },
    helper: {
      color: palette.muted,
      marginTop: spacing(0.5),
    },
    studentCard: {
      backgroundColor: palette.background,
      borderRadius: radius.md,
      padding: spacing(1.5),
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
    },
    studentRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: spacing(1.5),
    },
    avatar: {
      width: 52,
      height: 52,
      borderRadius: radius.pill,
      backgroundColor: '#DBEAFE',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: spacing(1.5),
    },
    avatarInitials: {
      fontSize: 22,
      fontWeight: '700',
      color: palette.primary,
    },
    studentName: {
      fontSize: 18,
      fontWeight: '700',
      color: palette.text,
    },
    studentMeta: {
      color: palette.muted,
    },
    schoolLabel: {
      color: palette.muted,
      marginTop: spacing(0.25),
    },
  });

export default function ProfileHeader({ parent, student }) {
  const styles = useThemedStyles(createStyles);
  if (!parent || !student) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.greeting}>Olá, {parent.name}</Text>
          <Text style={styles.helper}>{parent.schoolName}</Text>
        </View>
        <StatusChip label={student.status} tone="success" />
      </View>

      <View style={styles.studentCard}>
        <View style={styles.studentRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarInitials}>{student.name.substring(0, 1)}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.studentName}>{student.name}</Text>
            <Text style={styles.studentMeta}>{student.grade} - {student.shift}</Text>
            <Text style={styles.schoolLabel}>{parent.schoolName}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}
