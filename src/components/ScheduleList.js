import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { radius, spacing } from '../utils/theme';
import { useTheme } from '../store/ThemeContext';
import { useThemedStyles } from '../hooks/useThemedStyles';

const createStyles = (palette) =>
  StyleSheet.create({
    item: {
      width: 140,
      backgroundColor: palette.card,
      borderRadius: radius.md,
      padding: spacing(1.5),
      marginRight: spacing(1),
      alignItems: 'flex-start',
      borderWidth: 1,
      borderColor: palette.border,
    },
    time: {
      fontWeight: '700',
      color: palette.text,
    },
    label: {
      color: palette.muted,
      marginTop: spacing(0.5),
    },
    empty: {
      padding: spacing(2),
      alignItems: 'center',
    },
    emptyText: {
      color: palette.muted,
    },
  });

export default function ScheduleList({ data }) {
  const { palette } = useTheme();
  const styles = useThemedStyles(createStyles);
  const iconMap = useMemo(
    () => ({
      check: { name: 'checkmark-circle', color: palette.secondary },
      info: { name: 'information-circle', color: palette.primary },
      meal: { name: 'restaurant', color: palette.accent },
      exit: { name: 'log-out-outline', color: palette.primary },
    }),
    [palette]
  );

  if (!data || data.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>Sem eventos registrados.</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={data}
      keyExtractor={(item) => item.id}
      horizontal
      showsHorizontalScrollIndicator={false}
      renderItem={({ item }) => <ScheduleItem item={item} styles={styles} iconMap={iconMap} />}
      contentContainerStyle={{ paddingVertical: spacing(1) }}
    />
  );
}

function ScheduleItem({ item, styles, iconMap }) {
  const icon = iconMap[item.type] ?? iconMap.info;

  return (
    <View style={styles.item}>
      <Text style={styles.time}>{item.time}</Text>
      <Ionicons name={icon.name} size={18} color={icon.color} style={{ marginVertical: spacing(0.5) }} />
      <Text style={styles.label}>{item.label}</Text>
    </View>
  );
}


