import { Pressable, StyleSheet, Text, View } from 'react-native';
import { spacing } from '../utils/theme';
import { useTheme } from '../store/ThemeContext';

export default function SectionHeader({ title, actionLabel, onPressAction }) {
  const { palette } = useTheme();
  const styles = themedStyles(palette);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {actionLabel && onPressAction ? (
        <Pressable onPress={onPressAction} hitSlop={8}>
          <Text style={styles.action}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const themedStyles = (palette) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: spacing(1),
    },
    title: {
      fontSize: 18,
      fontWeight: '700',
      color: palette.text,
    },
    action: {
      color: palette.primary,
      fontWeight: '600',
    },
  });
