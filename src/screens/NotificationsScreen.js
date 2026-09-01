import { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, RefreshControl, StatusBar, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import MessageCard from '../components/MessageCard';
import NotificationCard from '../components/NotificationCard';
import { useParentDataContext } from '../store/ParentDataContext';
import { useTheme } from '../store/ThemeContext';
import { radius, spacing, shadow } from '../utils/theme';

export default function NotificationsScreen() {
  const { dashboard, loading, refresh, markMessageRead, markNotificationRead, selectedChildId } =
    useParentDataContext();
  const { palette } = useTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  const [selectedMessage, setSelectedMessage] = useState();
  const [selectedNotification, setSelectedNotification] = useState();
  const [activeTab, setActiveTab] = useState('unread');

  const notifications = dashboard?.notifications ?? [];
  const messages = dashboard?.messages ?? [];
  const normalize = (value) => (value ?? '').toString().trim().toLowerCase();
  const childGrades = useMemo(() => {
    const grades = (dashboard?.children ?? []).map((child) => normalize(child.grade));
    return new Set(grades.filter(Boolean));
  }, [dashboard?.children]);

  const matchesTarget = (notification) => {
    const processedId = notification?.aluno_id_processado ?? notification?.childId ?? null;
    if (selectedChildId && processedId != null) {
      const processedKey = processedId.toString();
      if (processedKey === '-1') return true;
      return processedKey === selectedChildId;
    }
    if (!notification?.target) return true;
    if (!childGrades.size) return true;
    return childGrades.has(normalize(notification.target));
  };

  const notificationsFiltered = useMemo(() => {
    const scoped = notifications.filter(matchesTarget);
    const sorted = [...scoped].sort(
      (a, b) => new Date(b.timestamp ?? 0).getTime() - new Date(a.timestamp ?? 0).getTime()
    );
    if (activeTab === 'read') {
      return sorted.filter((item) => item.read).slice(0, 7);
    }
    return sorted.filter((item) => !item.read);
  }, [activeTab, notifications, childGrades, selectedChildId]);

  const messagesFiltered = useMemo(() => {
    const sorted = [...messages].sort(
      (a, b) => new Date(b.timestamp ?? 0).getTime() - new Date(a.timestamp ?? 0).getTime()
    );
    if (activeTab === 'read') {
      return sorted.filter((item) => !item.unread).slice(0, 7);
    }
    return sorted.filter((item) => item.unread);
  }, [activeTab, messages]);

  const openMessage = async (message) => {
    setSelectedMessage(message);
    if (message.unread) {
      await markMessageRead(message.id);
    }
  };

  const openNotification = async (notification) => {
    setSelectedNotification(notification);
    if (!notification.read) {
      await markNotificationRead(notification.id);
    }
  };

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <View style={styles.headerContent}>
        <View style={styles.headerSpacer} />
        <Text style={styles.headerTitle}>Central de Avisos</Text>
        <View style={styles.headerSpacer} />
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={palette.primary} />
      {renderHeader()}

      <View style={styles.tabsRow}>
        <Pressable
          style={[styles.tabButton, activeTab === 'unread' && styles.tabButtonActive]}
          onPress={() => setActiveTab('unread')}
        >
          <Text style={[styles.tabText, activeTab === 'unread' && styles.tabTextActive]}>Não lidas</Text>
        </Pressable>
        <Pressable
          style={[styles.tabButton, activeTab === 'read' && styles.tabButtonActive]}
          onPress={() => setActiveTab('read')}
        >
          <Text style={[styles.tabText, activeTab === 'read' && styles.tabTextActive]}>Lidas</Text>
        </Pressable>
      </View>

      <FlatList
        data={[{ type: 'notifications' }, { type: 'messages' }]}
        keyExtractor={(item) => item.type}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
        renderItem={({ item }) => {
          if (item.type === 'notifications') {
            return (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="notifications" size={18} color={palette.primary} style={{ marginRight: 8 }} />
                  <Text style={styles.sectionTitle}>Notificações</Text>
                </View>

                <View style={styles.cardContainer}>
                  {notificationsFiltered.length === 0 ? (
                    <Text style={styles.empty}>Nenhuma notificação nesta aba.</Text>
                  ) : (
                    notificationsFiltered.map((notification, index) => (
                      <Pressable
                        key={notification.id}
                        onPress={() => openNotification(notification)}
                        style={index !== notificationsFiltered.length - 1 ? styles.separator : null}
                      >
                        <NotificationCard notification={notification} />
                      </Pressable>
                    ))
                  )}
                </View>
              </View>
            );
          }
          return (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="mail" size={18} color={palette.accent} style={{ marginRight: 8 }} />
                <Text style={styles.sectionTitle}>Mensagens</Text>
              </View>

              {messagesFiltered.length === 0 ? (
                <View style={[styles.cardContainer, { padding: spacing(2) }]}>
                  <Text style={styles.empty}>Nenhuma mensagem nesta aba.</Text>
                </View>
              ) : (
                messagesFiltered.map((msg) => (
                  <Pressable key={msg.id} onPress={() => openMessage(msg)} style={styles.messageWrapper}>
                    <MessageCard message={msg} />
                  </Pressable>
                ))
              )}
            </View>
          );
        }}
        ListFooterComponent={<View style={{ height: 100 }} />}
      />

      <Modal visible={!!selectedMessage} animationType="fade" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalSender}>{selectedMessage?.sender}</Text>
              <Pressable onPress={() => setSelectedMessage(undefined)}>
                <Ionicons name="close" size={24} color={palette.muted} />
              </Pressable>
            </View>
            <Text style={styles.modalTime}>
              {selectedMessage ? new Date(selectedMessage.timestamp).toLocaleString('pt-BR') : ''}
            </Text>
            <Text style={styles.modalBody}>{selectedMessage?.fullMessage ?? selectedMessage?.preview}</Text>
          </View>
        </View>
      </Modal>

      <Modal visible={!!selectedNotification} animationType="fade" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalSender}>{selectedNotification?.title}</Text>
              <Pressable onPress={() => setSelectedNotification(undefined)}>
                <Ionicons name="close" size={24} color={palette.muted} />
              </Pressable>
            </View>
            <Text style={styles.modalTime}>
              {selectedNotification ? new Date(selectedNotification.timestamp).toLocaleString('pt-BR') : ''}
            </Text>
            <Text style={styles.modalBody}>{selectedNotification?.description}</Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const createStyles = (palette) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: palette.background,
    },
    headerContainer: {
      backgroundColor: palette.primary,
      paddingTop: spacing(6),
      paddingBottom: spacing(3),
      borderBottomLeftRadius: radius.xl,
      borderBottomRightRadius: radius.xl,
    },
    headerContent: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing(2),
    },
    headerSpacer: {
      width: 40,
      height: 40,
    },
    headerTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    tabsRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      paddingHorizontal: spacing(2),
      paddingVertical: spacing(1),
      backgroundColor: palette.background,
    },
    tabButton: {
      paddingVertical: spacing(0.6),
      paddingHorizontal: spacing(2),
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: palette.border,
      marginHorizontal: spacing(0.5),
    },
    tabButtonActive: {
      backgroundColor: palette.primary,
      borderColor: palette.primary,
    },
    tabText: {
      color: palette.text,
      fontWeight: '600',
      fontSize: 13,
    },
    tabTextActive: {
      color: '#FFFFFF',
    },
    listContent: {
      padding: spacing(2),
      paddingTop: spacing(2),
    },
    section: {
      marginBottom: spacing(3),
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: spacing(1.5),
      paddingHorizontal: spacing(1),
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: palette.text,
      letterSpacing: 0.5,
    },
    cardContainer: {
      backgroundColor: palette.card,
      borderRadius: radius.lg,
      padding: spacing(1),
      ...shadow.card,
      borderWidth: 1,
      borderColor: palette.border,
    },
    separator: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: palette.border,
    },
    messageWrapper: {
      marginBottom: spacing(1.5),
      ...shadow.sm,
      backgroundColor: palette.card,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: palette.border,
      overflow: 'hidden',
    },
    empty: {
      color: palette.muted,
      textAlign: 'center',
      padding: spacing(2),
    },
    modalBackdrop: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: spacing(3),
    },
    modalContent: {
      width: '100%',
      backgroundColor: palette.card,
      borderRadius: radius.xl,
      padding: spacing(3),
      ...shadow.floating,
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing(1),
    },
    modalSender: {
      fontSize: 20,
      fontWeight: '800',
      color: palette.text,
    },
    modalTime: {
      fontSize: 12,
      color: palette.muted,
      marginBottom: spacing(2),
      fontWeight: '500',
    },
    modalBody: {
      fontSize: 16,
      color: palette.text,
      lineHeight: 24,
    },
  });
