import { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View, Pressable, StatusBar, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../store/ThemeContext';
import { useAuth } from '../store/AuthContext';
import { useParentDataContext } from '../store/ParentDataContext';
import ChangePasswordModal from '../components/ChangePasswordModal';
import { spacing, radius, shadow } from '../utils/theme';

export default function ProfileScreen() {
  const { dashboard, refresh, loading, children } = useParentDataContext();
  const { palette, mode, toggleTheme } = useTheme();
  const { logout } = useAuth();
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  const parent = dashboard?.parent;

  const styles = themedStyles(palette);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={palette.primary} />

      <View style={styles.headerBackground}>
        <View style={styles.headerDecoration} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor="#FFF" />}
      >
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarText}>{parent?.name?.charAt(0) || 'R'}</Text>
          </View>
          <Text style={styles.name}>{parent?.name || 'Responsavel'}</Text>
          <Text style={styles.email}>{parent?.email}</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Responsavel Financeiro</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Alunos vinculados</Text>
        {children && children.length ? (
          children.map((child) => (
            <View key={child.id} style={styles.studentCard}>
              <View style={styles.studentRow}>
                <View style={styles.studentIcon}>
                  {child.photo ? (
                    <Image source={{ uri: child.photo }} style={styles.studentPhoto} />
                  ) : (
                    <Text style={styles.studentInitial}>{child.name.substring(0, 1)}</Text>
                  )}
                </View>
                <View style={styles.studentInfo}>
                  <Text style={styles.studentName} numberOfLines={1}>
                    {child.name}
                  </Text>
                  <Text style={styles.studentDetail} numberOfLines={1}>
                    {child.grade} - {child.shift}
                  </Text>
                  {child.registration ? (
                    <Text style={styles.studentDetail} numberOfLines={1}>
                      Matricula: {child.registration}
                    </Text>
                  ) : null}
                </View>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.studentCard}>
            <Text style={styles.studentDetail}>Nenhum aluno encontrado.</Text>
          </View>
        )}

        <Text style={styles.sectionTitle}>Configuracoes do App</Text>
        <View style={styles.settingsGroup}>
          <Pressable style={styles.settingItem} onPress={toggleTheme}>
            <View style={styles.settingIconBox}>
              <Ionicons name={mode === 'light' ? 'moon' : 'sunny'} size={20} color={palette.text} />
            </View>
            <Text style={styles.settingLabel}>Tema {mode === 'light' ? 'Escuro' : 'Claro'}</Text>
          </Pressable>

          <View style={styles.divider} />

          <Pressable style={styles.settingItem} onPress={() => setShowPasswordModal(true)}>
            <View style={styles.settingIconBox}>
              <Ionicons name="key" size={20} color={palette.text} />
            </View>
            <Text style={styles.settingLabel}>Alterar senha</Text>
          </Pressable>

          <View style={styles.divider} />

          <Pressable style={styles.settingItem} onPress={logout}>
            <View style={[styles.settingIconBox, { backgroundColor: '#FEE2E2' }]}>
              <Ionicons name="log-out" size={20} color={palette.danger} />
            </View>
            <Text style={[styles.settingLabel, { color: palette.danger }]}>Sair da conta</Text>
          </Pressable>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      <ChangePasswordModal visible={showPasswordModal} onClose={() => setShowPasswordModal(false)} />
    </View>
  );
}

const themedStyles = (palette) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: palette.background,
    },
    headerBackground: {
      height: 180,
      backgroundColor: palette.primary,
      borderBottomLeftRadius: radius.xl,
      borderBottomRightRadius: radius.xl,
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 0,
    },
    headerDecoration: {
      position: 'absolute',
      top: -50,
      right: -50,
      width: 200,
      height: 200,
      borderRadius: 100,
      backgroundColor: 'rgba(255,255,255,0.1)',
    },
    scroll: {
      flex: 1,
    },
    content: {
      padding: spacing(3),
      paddingTop: 80,
    },
    profileCard: {
      backgroundColor: palette.card,
      borderRadius: radius.xl,
      padding: spacing(3),
      alignItems: 'center',
      ...shadow.floating,
      marginBottom: spacing(4),
    },
    avatarContainer: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: palette.background,
      borderWidth: 4,
      borderColor: '#FFFFFF',
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: -60,
      marginBottom: spacing(1.5),
      ...shadow.sm,
    },
    avatarText: {
      fontSize: 32,
      fontWeight: '700',
      color: palette.primary,
    },
    name: {
      fontSize: 22,
      fontWeight: '800',
      color: palette.text,
      textAlign: 'center',
    },
    email: {
      fontSize: 14,
      color: palette.muted,
      marginBottom: spacing(1.5),
    },
    badge: {
      backgroundColor: '#EFF6FF',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: radius.pill,
    },
    badgeText: {
      color: palette.primary,
      fontWeight: '700',
      fontSize: 12,
    },
    sectionTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: palette.muted,
      textTransform: 'uppercase',
      letterSpacing: 1,
      marginBottom: spacing(1.5),
      marginLeft: spacing(1),
    },
    studentCard: {
      backgroundColor: palette.card,
      borderRadius: radius.lg,
      padding: spacing(2),
      marginBottom: spacing(2),
      ...shadow.card,
      borderWidth: 1,
      borderColor: palette.border,
    },
    studentRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    studentInfo: {
      flex: 1,
      minWidth: 0,
    },
    studentIcon: {
      width: 48,
      height: 48,
      borderRadius: radius.md,
      backgroundColor: '#EFF6FF',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: spacing(2),
      overflow: 'hidden',
    },
    studentPhoto: {
      width: '100%',
      height: '100%',
      resizeMode: 'cover',
    },
    studentInitial: {
      fontSize: 20,
      fontWeight: '700',
      color: palette.primary,
    },
    studentName: {
      fontSize: 18,
      fontWeight: '700',
      color: palette.text,
    },
    studentDetail: {
      color: palette.muted,
      marginTop: 2,
    },
    settingsGroup: {
      backgroundColor: palette.card,
      borderRadius: radius.lg,
      padding: spacing(1),
      ...shadow.card,
      borderWidth: 1,
      borderColor: palette.border,
    },
    settingItem: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: spacing(1.5),
    },
    settingIconBox: {
      width: 36,
      height: 36,
      borderRadius: radius.md,
      backgroundColor: palette.background,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: spacing(2),
    },
    settingLabel: {
      flex: 1,
      fontSize: 16,
      fontWeight: '600',
      color: palette.text,
    },
    divider: {
      height: 1,
      backgroundColor: palette.border,
      marginHorizontal: spacing(2),
    },
  });
