import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import dayjs from '../utils/datetime';
import ActionButton from './ActionButton';
import StatusChip from './StatusChip';
import { radius, spacing } from '../utils/theme';
import { useThemedStyles } from '../hooks/useThemedStyles';
import { useTheme } from '../store/ThemeContext';

const createStyles = (palette) =>
  StyleSheet.create({
    container: {
      backgroundColor: palette.card,
      borderRadius: radius.lg,
      padding: spacing(2),
      marginTop: spacing(1.5),
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
    },
    header: {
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
    description: {
      color: palette.muted,
    },
    metaBox: {
      backgroundColor: palette.background,
      borderRadius: radius.md,
      padding: spacing(1.5),
      marginTop: spacing(1.5),
    },
    metaLabel: {
      fontSize: 13,
      color: palette.muted,
    },
    metaValue: {
      fontSize: 20,
      fontWeight: '700',
      color: palette.text,
      marginTop: spacing(0.5),
    },
    metaHelper: {
      color: palette.muted,
      marginTop: spacing(0.25),
    },
    error: {
      color: palette.danger,
      marginTop: spacing(1),
    },
    button: {
      marginTop: spacing(1.5),
    },
  });

export default function ReleaseAccessCard({ state, onRelease, onReset }) {
  const styles = useThemedStyles(createStyles);
  const { palette } = useTheme();
  const isSending = state?.status === 'sending';
  const isAwaiting = state?.status === 'awaiting';
  const isError = state?.status === 'error';

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Controle de saída</Text>
        {isAwaiting ? <StatusChip label="Aguardando portaria" tone="warning" /> : null}
      </View>
      <Text style={styles.description}>Libere a saída do aluno e acompanhe o status recebido pela portaria.</Text>

      {isAwaiting ? (
        <View style={styles.metaBox}>
          <Text style={styles.metaLabel}>Solicitação</Text>
          <Text style={styles.metaValue}>{dayjs(state.requestedAt).format('HH:mm')}</Text>
          <Text style={styles.metaHelper}>Portaria: {state.gate}</Text>
          <Text style={styles.metaHelper}>Expira às {dayjs(state.expiresAt).format('HH:mm')}</Text>
        </View>
      ) : null}

      {isError ? <Text style={styles.error}>{state?.message ?? 'Não foi possível comunicar a portaria. Tente novamente.'}</Text> : null}

      <ActionButton
        label={isAwaiting ? 'Atualizar status' : 'Liberar saída agora'}
        onPress={onRelease}
        disabled={isSending}
        style={styles.button}
      />

      {isSending ? <ActivityIndicator color={palette.primary} style={{ marginTop: spacing(1) }} /> : null}

      {isAwaiting ? (
        <ActionButton
          label="Cancelar liberação"
          variant="ghost"
          onPress={onReset}
          style={{ marginTop: spacing(1) }}
        />
      ) : null}
    </View>
  );
}
