import { useMemo, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import InfoCard from '../components/InfoCard';
import { useParentDataContext } from '../store/ParentDataContext';
import { useTheme } from '../store/ThemeContext';
import dayjs from '../utils/datetime';
import { radius, spacing, shadow } from '../utils/theme';

const NOTIFICATIONS_ROUTE = 'Notificacoes';

export default function HomeScreen({ navigation }) {
  const { dashboard, loading, refresh, unreadMessages, children, selectedChildId, selectChild } = useParentDataContext();
  const { palette, mode } = useTheme();

  const summary = dashboard?.summary ?? [];
  const visibleSummary = useMemo(() => summary.filter((item) => item.id !== 'school'), [summary]);
  const schoolName = dashboard?.parent?.schoolName ?? '';
  const selectedChild = useMemo(
    () => children.find((child) => child.id === selectedChildId),
    [children, selectedChildId]
  );
  const parentName = dashboard?.parent?.name ?? 'Responsável';
  const parentFirst = parentName.split(' ')[0] || parentName;
  const isFeminineName = useMemo(() => {
    const normalized = parentFirst.trim().toLowerCase();
    if (!normalized) return false;
    return normalized.endsWith('a');
  }, [parentFirst]);
  const greeting = `Bem-${isFeminineName ? 'vinda' : 'vindo'} de volta,`;
  const schedule = dashboard?.schedule ?? [];
  const getInitial = (value) => {
    const trimmed = (value ?? '').toString().trim();
    return trimmed ? trimmed[0].toUpperCase() : '?';
  };

  const [showTimeline, setShowTimeline] = useState(false);
  const [filterMode, setFilterMode] = useState('day');
  const [filterDay, setFilterDay] = useState(() => dayjs().format('DD/MM/YYYY'));
  const [filterStart, setFilterStart] = useState(() => dayjs().format('DD/MM/YYYY'));
  const [filterEnd, setFilterEnd] = useState(() => dayjs().format('DD/MM/YYYY'));

  const statusLabel = selectedChild ? `${selectedChild.grade} - ${selectedChild.shift}` : 'Selecione um aluno';
  const statusRegistration = selectedChild?.registration ? `Matrícula: ${selectedChild.registration}` : null;
  const isPresentToday = useMemo(() => {
    const todayKey = dayjs().format('YYYY-MM-DD');
    return schedule.some((item) => item.dateKey === todayKey && item.type === 'check');
  }, [schedule]);
  const statusText = isPresentToday ? 'Presente' : 'Ausente';
  const hasUnreadNotifications = (dashboard?.notifications ?? []).some((item) => !item.read);
  const hasUnreadMessages = (unreadMessages ?? []).length > 0;
  const hasBadge = hasUnreadNotifications || hasUnreadMessages;

  const filteredSchedule = useMemo(() => {
    if (!schedule.length) return [];

    if (filterMode === 'range') {
      const startDate = dayjs(filterStart, 'DD/MM/YYYY', true);
      const endDate = dayjs(filterEnd, 'DD/MM/YYYY', true);
      if (!startDate.isValid() || !endDate.isValid()) return schedule;

      const from = startDate.startOf('day');
      const to = endDate.endOf('day');
      const minDate = from.isAfter(to) ? to : from;
      const maxDate = from.isAfter(to) ? from : to;

      return schedule.filter((item) => {
        const value = dayjs(item.dateTime);
        return (value.isAfter(minDate) || value.isSame(minDate)) && (value.isBefore(maxDate) || value.isSame(maxDate));
      });
    }

    const day = dayjs(filterDay, 'DD/MM/YYYY', true);
    if (!day.isValid()) return schedule;
    const target = day.format('YYYY-MM-DD');
    return schedule.filter((item) => item.dateKey === target);
  }, [filterMode, filterDay, filterStart, filterEnd, schedule]);

  const latestUpdate = filteredSchedule[0];

  const styles = useMemo(() => themedStyles(palette), [palette]);

  const openTimeline = () => {
    setFilterMode('day');
    setFilterDay(dayjs().format('DD/MM/YYYY'));
    setShowTimeline(true);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle={mode === 'light' ? 'dark-content' : 'light-content'} />

      <View style={styles.header}>
        <Text style={styles.headerBrand}>SOLLUS ACCESS ESCOLA</Text>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>{greeting}</Text>
            <Text style={styles.parentName}>{parentFirst}</Text>
          </View>
          <Pressable onPress={() => navigation.navigate(NOTIFICATIONS_ROUTE)} style={styles.bell}>
            <Ionicons name="notifications-outline" size={22} color="#FFF" />
            {hasBadge ? <View style={styles.badge} /> : null}
          </Pressable>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.childrenRow}>
          {children.map((child) => {
            const isSelected = child.id === selectedChildId;
            return (
              <Pressable
                key={child.id}
                onPress={() => selectChild(child.id)}
                style={[styles.childPill, isSelected && styles.childPillActive]}
              >
                <View style={[styles.childAvatar, isSelected && styles.childAvatarActive]}>
                  {child.photo ? (
                    <Image source={{ uri: child.photo }} style={styles.childAvatarImage} />
                  ) : (
                    <Text style={[styles.childAvatarText, isSelected && styles.childAvatarTextActive]}>
                      {getInitial(child.name)}
                    </Text>
                  )}
                </View>
                <Text style={[styles.childName, isSelected && styles.childNameActive]} numberOfLines={1}>
                  {child.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
      >
        {schoolName ? <Text style={styles.schoolTitle}>{schoolName}</Text> : null}
        <View style={styles.statusCard}>
          <View>
            <Text style={styles.statusLabel}>Status Atual</Text>
            <Text style={styles.statusValue}>{statusLabel}</Text>
            {statusRegistration ? <Text style={styles.statusMeta}>{statusRegistration}</Text> : null}
          </View>
          <View style={[styles.statusChip, isPresentToday ? styles.statusChipPresent : styles.statusChipAbsent]}>
            <View style={[styles.statusDot, isPresentToday ? styles.statusDotPresent : styles.statusDotAbsent]} />
            <Text
              style={[styles.statusChipText, isPresentToday ? styles.statusChipTextPresent : styles.statusChipTextAbsent]}
            >
              {statusText}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Visão Geral</Text>
          </View>
          <View style={styles.summaryRow}>
            {visibleSummary.map((item) => (
              <Pressable key={item.id} style={styles.summaryItem} onPress={openTimeline}>
                <InfoCard label={item.label} value={item.value} helper={item.helper} tone={item.tone} />
              </Pressable>
            ))}
          </View>
        </View>
        <View style={{ height: spacing(6) }} />
      </ScrollView>

      <Modal visible={showTimeline} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Movimentações</Text>
              <Pressable onPress={() => setShowTimeline(false)}>
                <Ionicons name="close" size={22} color={palette.muted} />
              </Pressable>
            </View>

            <View style={styles.filterRow}>
              <Pressable
                style={[styles.filterButton, filterMode === 'day' && styles.filterButtonActive]}
                onPress={() => setFilterMode('day')}
              >
                <Text
                  style={[styles.filterButtonText, filterMode === 'day' && styles.filterButtonTextActive]}
                >
                  Dia
                </Text>
              </Pressable>
              <Pressable
                style={[styles.filterButton, filterMode === 'range' && styles.filterButtonActive]}
                onPress={() => setFilterMode('range')}
              >
                <Text
                  style={[styles.filterButtonText, filterMode === 'range' && styles.filterButtonTextActive]}
                >
                  Período
                </Text>
              </Pressable>
              <Pressable
                style={styles.filterToday}
                onPress={() => {
                  setFilterMode('day');
                  setFilterDay(dayjs().format('DD/MM/YYYY'));
                }}
              >
                <Text style={styles.filterTodayText}>Hoje</Text>
              </Pressable>
            </View>

            {filterMode === 'day' ? (
              <View style={styles.filterInputRow}>
                <Text style={styles.filterLabel}>Data</Text>
                <TextInput
                  value={filterDay}
                  onChangeText={setFilterDay}
                  placeholder="DD/MM/AAAA"
                  placeholderTextColor={palette.muted}
                  keyboardType="numeric"
                  style={styles.filterInput}
                />
              </View>
            ) : (
              <View style={styles.filterInputRow}>
                <View style={styles.filterField}>
                  <Text style={styles.filterLabel}>De</Text>
                  <TextInput
                    value={filterStart}
                    onChangeText={setFilterStart}
                    placeholder="DD/MM/AAAA"
                    placeholderTextColor={palette.muted}
                    keyboardType="numeric"
                    style={styles.filterInput}
                  />
                </View>
                <View style={styles.filterField}>
                  <Text style={styles.filterLabel}>Até</Text>
                  <TextInput
                    value={filterEnd}
                    onChangeText={setFilterEnd}
                    placeholder="DD/MM/AAAA"
                    placeholderTextColor={palette.muted}
                    keyboardType="numeric"
                    style={styles.filterInput}
                  />
                </View>
              </View>
            )}

            <Text style={styles.modalUpdate}>
              Última atualização:{' '}
              {latestUpdate ? dayjs(latestUpdate.dateTime).format('DD/MM/YYYY HH:mm') : '-'}
            </Text>

            {filteredSchedule.length === 0 ? (
              <Text style={styles.empty}>Sem registros para a data selecionada.</Text>
            ) : (
              filteredSchedule.map((item) => (
                <View key={item.id} style={styles.timelineRow}>
                  <View style={styles.timelineHeader}>
                    <Text style={styles.timelineTime}>{item.time}</Text>
                    <Text
                      style={[
                        styles.timelineBadge,
                        item.type === 'exit' ? styles.timelineBadgeExit : styles.timelineBadgeEntry,
                      ]}
                    >
                      {item.direction}
                    </Text>
                  </View>
                  <Text style={styles.timelineLabel}>{item.studentName}</Text>
                  <Text style={styles.timelineMeta}>Equipamento: {item.equipment}</Text>
                  {item.registration ? (
                    <Text style={styles.timelineMeta}>Matrícula: {item.registration}</Text>
                  ) : null}
                </View>
              ))
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const themedStyles = (palette) =>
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
    headerBrand: {
      color: 'rgba(255,255,255,0.9)',
      fontSize: 13,
      fontWeight: '800',
      letterSpacing: 1.4,
      textAlign: 'center',
      position: 'absolute',
      top: spacing(3),
      left: 0,
      right: 0,
    },
    headerTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing(2),
    },
    greeting: {
      color: 'rgba(255,255,255,0.8)',
      fontSize: 13,
    },
    parentName: {
      color: '#FFFFFF',
      fontSize: 22,
      fontWeight: '800',
    },
    bell: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: 'rgba(255,255,255,0.2)',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
    },
    badge: {
      position: 'absolute',
      top: 10,
      right: 12,
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: palette.secondary,
    },
    childrenRow: {
      alignItems: 'center',
      paddingVertical: spacing(1),
    },
    childPill: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: spacing(1.5),
      paddingVertical: spacing(0.75),
      backgroundColor: 'rgba(255,255,255,0.15)',
      borderRadius: radius.pill,
      marginRight: spacing(1),
    },
    childPillActive: {
      backgroundColor: '#FFFFFF',
    },
    childAvatar: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: 'rgba(255,255,255,0.2)',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: spacing(0.75),
      overflow: 'hidden',
    },
    childAvatarActive: {
      backgroundColor: palette.primary,
    },
    childAvatarImage: {
      width: '100%',
      height: '100%',
      resizeMode: 'cover',
    },
    childAvatarText: {
      color: '#FFFFFF',
      fontWeight: '700',
    },
    childAvatarTextActive: {
      color: '#FFFFFF',
    },
    childName: {
      color: '#FFFFFF',
      fontWeight: '600',
      maxWidth: 110,
    },
    childNameActive: {
      color: palette.primary,
    },
    scroll: {
      flex: 1,
    },
    content: {
      paddingHorizontal: spacing(2),
      paddingTop: spacing(2),
    },
    schoolTitle: {
      color: palette.primary,
      fontSize: 18,
      fontWeight: '800',
      marginBottom: spacing(1),
    },
    statusCard: {
      backgroundColor: palette.card,
      borderRadius: radius.lg,
      padding: spacing(2),
      ...shadow.card,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing(2),
    },
    statusLabel: {
      color: palette.muted,
      fontSize: 12,
    },
    statusValue: {
      color: palette.text,
      fontSize: 16,
      fontWeight: '700',
      marginTop: spacing(0.5),
    },
    statusMeta: {
      color: palette.muted,
      fontSize: 12,
      marginTop: spacing(0.5),
    },
    statusChip: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: spacing(1),
      paddingVertical: spacing(0.5),
      borderRadius: radius.pill,
    },
    statusChipPresent: {
      backgroundColor: 'rgba(16,185,129,0.12)',
    },
    statusChipAbsent: {
      backgroundColor: 'rgba(239,68,68,0.12)',
    },
    statusDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      marginRight: spacing(0.5),
    },
    statusDotPresent: {
      backgroundColor: palette.secondary,
    },
    statusDotAbsent: {
      backgroundColor: palette.danger,
    },
    statusChipText: {
      fontWeight: '700',
      fontSize: 12,
    },
    statusChipTextPresent: {
      color: palette.secondary,
    },
    statusChipTextAbsent: {
      color: palette.danger,
    },
    section: {
      marginTop: spacing(1),
      marginBottom: spacing(2),
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: spacing(1),
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: palette.text,
    },
    summaryRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
    },
    summaryItem: {
      flex: 1,
      minWidth: '48%',
      marginRight: spacing(1),
      marginBottom: spacing(1),
    },
    empty: {
      color: palette.muted,
    },
    modalBackdrop: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.35)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: spacing(2),
    },
    modalContent: {
      width: '100%',
      backgroundColor: palette.card,
      borderRadius: radius.lg,
      padding: spacing(2),
      ...shadow.card,
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing(1),
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: palette.text,
    },
    modalUpdate: {
      color: palette.muted,
      fontSize: 12,
      marginBottom: spacing(1.5),
    },
    filterRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: spacing(1),
    },
    filterButton: {
      paddingVertical: spacing(0.5),
      paddingHorizontal: spacing(1.5),
      borderRadius: radius.pill,
      backgroundColor: palette.background,
      marginRight: spacing(1),
      borderWidth: 1,
      borderColor: palette.border,
    },
    filterButtonActive: {
      backgroundColor: palette.primary,
      borderColor: palette.primary,
    },
    filterButtonText: {
      color: palette.text,
      fontWeight: '600',
      fontSize: 12,
    },
    filterButtonTextActive: {
      color: '#FFFFFF',
    },
    filterToday: {
      marginLeft: 'auto',
      paddingVertical: spacing(0.5),
      paddingHorizontal: spacing(1.5),
      borderRadius: radius.pill,
      backgroundColor: 'rgba(59,130,246,0.12)',
    },
    filterTodayText: {
      color: palette.primary,
      fontWeight: '700',
      fontSize: 12,
    },
    filterInputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: spacing(1),
    },
    filterField: {
      flex: 1,
      marginRight: spacing(1),
    },
    filterLabel: {
      color: palette.muted,
      fontSize: 12,
      marginBottom: spacing(0.5),
    },
    filterInput: {
      borderWidth: 1,
      borderColor: palette.border,
      borderRadius: radius.md,
      paddingHorizontal: spacing(1),
      paddingVertical: spacing(0.75),
      color: palette.text,
    },
    timelineRow: {
      paddingVertical: spacing(0.75),
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: palette.border,
    },
    timelineHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    timelineTime: {
      fontWeight: '700',
      color: palette.text,
    },
    timelineBadge: {
      paddingHorizontal: spacing(1),
      paddingVertical: spacing(0.25),
      borderRadius: radius.pill,
      fontSize: 11,
      fontWeight: '700',
      textTransform: 'uppercase',
      overflow: 'hidden',
    },
    timelineBadgeEntry: {
      backgroundColor: 'rgba(16,185,129,0.15)',
      color: palette.secondary,
    },
    timelineBadgeExit: {
      backgroundColor: 'rgba(245,158,11,0.15)',
      color: palette.warning,
    },
    timelineLabel: {
      color: palette.text,
      marginTop: spacing(0.25),
      fontWeight: '600',
    },
    timelineMeta: {
      color: palette.muted,
      marginTop: spacing(0.25),
      fontSize: 12,
    },
  });

