import { useEffect, useMemo, useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../store/ThemeContext';
import { useAuth } from '../store/AuthContext';
import { changePassword } from '../services/supabaseApi';
import { radius, spacing, shadow } from '../utils/theme';

export default function ChangePasswordModal({ visible, forced = false, onClose }) {
  const { palette } = useTheme();
  const { user, updateUser, updatePassword } = useAuth();
  const styles = useMemo(() => createStyles(palette), [palette]);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setError('');
      setLoading(false);
    }
  }, [visible]);

  const handleClose = () => {
    if (forced) return;
    if (onClose) onClose();
  };

  const handleSave = async () => {
    if (!user?.id) {
      setError('Usuario invalido.');
      return;
    }
    if (!currentPassword || !newPassword || !confirmPassword) {
      setError('Preencha todos os campos.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('As senhas nao coincidem.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await changePassword({
        responsavelId: user.id,
        currentPassword,
        newPassword,
      });

      updatePassword(newPassword);
      updateUser({ trocaSenha: false, troca_senha: false, mustChangePassword: false });

      const storedPassword = await AsyncStorage.getItem('password');
      if (storedPassword != null) {
        await AsyncStorage.setItem('password', newPassword);
      }

      Alert.alert('Senha alterada', 'Senha alterada com sucesso.', [
        {
          text: 'OK',
          onPress: () => {
            if (onClose) onClose();
          },
        },
      ]);
    } catch (err) {
      setError(err?.message ?? 'Nao foi possivel alterar a senha.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={!!visible} animationType="fade" transparent onRequestClose={handleClose}>
      <View style={styles.backdrop}>
        <View style={styles.modal}>
          <View style={styles.header}>
            <Text style={styles.title}>{forced ? 'Atualize sua senha' : 'Alterar senha'}</Text>
            {!forced ? (
              <Pressable onPress={handleClose}>
                <Ionicons name="close" size={22} color={palette.muted} />
              </Pressable>
            ) : null}
          </View>
          {forced ? (
            <Text style={styles.subtitle}>Por seguranca, atualize sua senha para continuar.</Text>
          ) : null}

          <View style={styles.field}>
            <Text style={styles.label}>Senha atual</Text>
            <TextInput
              style={styles.input}
              value={currentPassword}
              onChangeText={setCurrentPassword}
              secureTextEntry
              autoCapitalize="none"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Nova senha</Text>
            <TextInput
              style={styles.input}
              value={newPassword}
              onChangeText={setNewPassword}
              secureTextEntry
              autoCapitalize="none"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Confirmar nova senha</Text>
            <TextInput
              style={styles.input}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
              autoCapitalize="none"
            />
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Pressable style={[styles.button, loading && styles.buttonDisabled]} onPress={handleSave} disabled={loading}>
            <Text style={styles.buttonText}>{loading ? 'Salvando...' : 'Salvar senha'}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (palette) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: 'rgba(15,23,42,0.65)',
      justifyContent: 'center',
      padding: spacing(3),
    },
    modal: {
      backgroundColor: palette.card,
      borderRadius: radius.xl,
      padding: spacing(3),
      ...shadow.floating,
      borderWidth: 1,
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
      fontWeight: '800',
      color: palette.text,
    },
    subtitle: {
      color: palette.muted,
      marginBottom: spacing(1.5),
    },
    field: {
      marginBottom: spacing(1.5),
    },
    label: {
      color: palette.text,
      fontWeight: '600',
      marginBottom: spacing(0.5),
    },
    input: {
      borderWidth: 1,
      borderColor: palette.border,
      borderRadius: radius.md,
      paddingHorizontal: spacing(1.5),
      paddingVertical: spacing(1.1),
      color: palette.text,
      backgroundColor: palette.background,
    },
    error: {
      color: palette.danger,
      fontWeight: '600',
      marginBottom: spacing(1),
    },
    button: {
      backgroundColor: palette.primary,
      borderRadius: radius.md,
      paddingVertical: spacing(1.4),
      alignItems: 'center',
    },
    buttonDisabled: {
      opacity: 0.7,
    },
    buttonText: {
      color: '#FFFFFF',
      fontWeight: '700',
    },
  });
