import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import dayjs from '../utils/datetime';
import { spacing } from '../utils/theme';
import { useTheme } from '../store/ThemeContext';
import { useThemedStyles } from '../hooks/useThemedStyles';

const createIconMap = (palette) => ({
  alert: { name: 'warning-outline', color: palette.warning },
  info: { name: 'information-circle-outline', color: palette.primary },
  success: { name: 'checkmark-done-circle-outline', color: palette.secondary },
});

const createStyles = (palette) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      paddingVertical: spacing(1.25),
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: palette.border,
    },
    read: {
      opacity: 0.7,
    },
    icon: {
      marginRight: spacing(1.25),
    },
    title: {
      fontWeight: '600',
      color: palette.text,
    },
    description: {
      color: palette.muted,
      marginTop: spacing(0.5),
    },
    time: {
      marginTop: spacing(0.5),
      fontSize: 12,
      color: palette.muted,
    },
  });

export default function NotificationCard({ notification, onPress }) {
  const { palette } = useTheme();
  const styles = useThemedStyles(createStyles);
  const iconMap = createIconMap(palette);
  const meta = iconMap[notification.type] ?? iconMap.info;
  const timeLabel = dayjs(notification.timestamp).add(-dayjs().utcOffset(), 'minute').format('HH:mm');

  return (
    <View style={[styles.container, notification.read ? styles.read : null]}>
      <Ionicons name={meta.name} size={22} color={meta.color} style={styles.icon} />
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{notification.title}</Text>
        <Text style={styles.description}>{notification.description}</Text>
        <Text style={styles.time}>{timeLabel}</Text>
      </View>
    </View>
  );
}
