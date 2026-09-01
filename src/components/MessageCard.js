import { StyleSheet, Text, View } from 'react-native';
import dayjs from '../utils/datetime';
import { radius, spacing } from '../utils/theme';
import { useThemedStyles } from '../hooks/useThemedStyles';

const createStyles = (palette) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      backgroundColor: palette.card,
      borderRadius: radius.md,
      padding: spacing(1.5),
      marginBottom: spacing(1),
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
    },
    unread: {
      borderColor: '#BFDBFE',
    },
    dotWrapper: {
      paddingTop: spacing(0.5),
      marginRight: spacing(1),
    },
    dot: {
      width: 10,
      height: 10,
      borderRadius: radius.pill,
      backgroundColor: '#E5E7EB',
    },
    dotActive: {
      backgroundColor: palette.primary,
    },
    sender: {
      fontSize: 15,
      fontWeight: '700',
      color: palette.text,
      marginBottom: spacing(0.5),
    },
    preview: {
      color: palette.muted,
    },
    time: {
      marginLeft: spacing(1),
      fontSize: 12,
      color: palette.muted,
    },
  });

export default function MessageCard({ message }) {
  const styles = useThemedStyles(createStyles);
  const timeLabel = dayjs(message.timestamp).format('DD/MM - HH:mm');

  return (
    <View style={[styles.container, message.unread ? styles.unread : null]}>
      <View style={styles.dotWrapper}>
        <View style={[styles.dot, message.unread ? styles.dotActive : null]} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.sender}>{message.sender}</Text>
        <Text style={styles.preview}>{message.preview}</Text>
      </View>
      <Text style={styles.time}>{timeLabel}</Text>
    </View>
  );
}
