import { StyleSheet, Text, View } from 'react-native';
import { spacing } from '../utils/theme';
import { useTheme } from '../store/ThemeContext';
import { useAuth } from '../store/AuthContext';

export default function SchoolBrand() {
  const { user } = useAuth();
  const { palette } = useTheme();
  const styles = themedStyles(palette);
  const schoolName = (user?.schoolName ?? 'SOLLUS ACCESS ESCOLA').toUpperCase();

  return (
    <View style={styles.container}>
      <Text style={styles.name}>{schoolName}</Text>
    </View>
  );
}

const themedStyles = (palette) =>
  StyleSheet.create({
    container: {
      paddingVertical: spacing(1.5),
      alignItems: 'center',
    },
    name: {
      fontSize: 20,
      fontWeight: '800',
      letterSpacing: 1.5,
      color: palette.primary,
    },
  });
