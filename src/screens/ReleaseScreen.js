import { useMemo } from 'react';
import { Image, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../store/ThemeContext';
import { spacing, radius, shadow } from '../utils/theme';

export default function ReleaseScreen() {
  const { palette } = useTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={palette.primary} />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Controle de Saída</Text>
        <Text style={styles.headerSubtitle}>Gerencie a liberação dos alunos</Text>
      </View>
      <View style={styles.card}>
        <View style={styles.devImageWrapper}>
          <Image source={require('../../static/images/em dev.png')} style={styles.devImage} />
        </View>
        <Text style={styles.title}>Função em desenvolvimento</Text>
        <Text style={styles.body}>
          Estamos preparando esta funcionalidade para você liberar saídas diretamente pelo aplicativo.
        </Text>
        <Text style={styles.body}>Volte em breve para testar.</Text>
      </View>
    </View>
  );
}

const createStyles = (palette) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: palette.background,
    },
    header: {
      backgroundColor: palette.primary,
      paddingTop: spacing(6),
      paddingBottom: spacing(3),
      paddingHorizontal: spacing(2),
      borderBottomLeftRadius: radius.xl,
      borderBottomRightRadius: radius.xl,
    },
    headerTitle: {
      color: '#FFFFFF',
      fontSize: 24,
      fontWeight: '800',
    },
    headerSubtitle: {
      color: 'rgba(255,255,255,0.9)',
      marginTop: 4,
    },
    card: {
      marginTop: -spacing(3),
      marginHorizontal: spacing(2),
      backgroundColor: palette.card,
      borderRadius: radius.lg,
      padding: spacing(2),
      ...shadow.card,
      borderWidth: 1,
      borderColor: palette.border,
    },
    devImageWrapper: {
      borderRadius: radius.lg,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: palette.border,
      backgroundColor: palette.card,
      ...shadow.sm,
      aspectRatio: 1,
      marginBottom: spacing(1.5),
    },
    devImage: {
      width: '100%',
      height: '100%',
      resizeMode: 'contain',
    },
    title: {
      fontSize: 18,
      fontWeight: '700',
      color: palette.text,
      marginBottom: spacing(1),
    },
    body: {
      color: palette.muted,
      marginTop: spacing(0.5),
    },
  });
