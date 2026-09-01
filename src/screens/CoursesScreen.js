import { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, RefreshControl, StatusBar, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useParentDataContext } from '../store/ParentDataContext';
import { useTheme } from '../store/ThemeContext';
import { radius, spacing, shadow } from '../utils/theme';

export default function CoursesScreen() {
  const { dashboard, loading, refresh } = useParentDataContext();
  const { palette } = useTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  const [selectedCourse, setSelectedCourse] = useState();
  const courses = dashboard?.courses ?? [];
  const courseHistory = dashboard?.courseHistory ?? [];
  const student = dashboard?.student;

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <View style={styles.headerContent}>
        <View style={styles.headerSpacer} />
        <Text style={styles.headerTitle}>Cursos</Text>
        <View style={styles.headerSpacer} />
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={palette.primary} />
      {renderHeader()}

      <FlatList
        data={courses}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
        ListHeaderComponent={
          <View style={styles.sectionHeader}>
            <Ionicons name="school" size={18} color={palette.primary} style={{ marginRight: 8 }} />
            <Text style={styles.sectionTitle}>
              {student ? `Cursos de ${student.name}` : 'Cursos matriculados'}
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>Nenhum curso encontrado para este aluno.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable style={styles.card} onPress={() => setSelectedCourse(item)}>
            <Text style={styles.cardTitle}>{item.name}</Text>
            {item.detail ? <Text style={styles.cardDetail}>{item.detail}</Text> : null}
            {item.lastEvent ? (
              <Text style={styles.cardMeta}>
                Último registro: {new Date(item.lastEvent).toLocaleString('pt-BR')}
              </Text>
            ) : null}
          </Pressable>
        )}
        ListFooterComponent={
          <View>
            <View style={styles.historyHeader}>
              <Ionicons name="time" size={18} color={palette.warning} style={{ marginRight: 8 }} />
              <Text style={styles.sectionTitle}>Histórico de presença em cursos</Text>
            </View>

            {courseHistory.length === 0 ? (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyText}>Nenhum acesso registrado para cursos.</Text>
              </View>
            ) : (
              courseHistory.map((item) => (
                <View key={item.id} style={styles.card}>
                  <Text style={styles.cardTitle}>{item.courseName}</Text>
                  <Text style={styles.cardDetail}>{item.direction}</Text>
                  {item.equipment && item.equipment !== item.courseName ? (
                    <Text style={styles.cardMeta}>Local: {item.equipment}</Text>
                  ) : null}
                  {item.timestamp ? (
                    <Text style={styles.cardMeta}>{new Date(item.timestamp).toLocaleString('pt-BR')}</Text>
                  ) : null}
                </View>
              ))
            )}

            <View style={{ height: 100 }} />
          </View>
        }
        showsVerticalScrollIndicator={false}
      />

      <Modal visible={!!selectedCourse} animationType="fade" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{selectedCourse?.name}</Text>
              <Pressable onPress={() => setSelectedCourse(undefined)}>
                <Ionicons name="close" size={24} color={palette.muted} />
              </Pressable>
            </View>
            <Text style={styles.modalBody}>{selectedCourse?.detail || 'Sem detalhes adicionais.'}</Text>
            {selectedCourse?.lastEvent ? (
              <Text style={styles.modalMeta}>
                Último registro: {new Date(selectedCourse.lastEvent).toLocaleString('pt-BR')}
              </Text>
            ) : null}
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
    listContent: {
      padding: spacing(2),
      paddingTop: spacing(3),
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: spacing(2),
      paddingHorizontal: spacing(1),
    },
    historyHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: spacing(1.5),
      marginBottom: spacing(2),
      paddingHorizontal: spacing(1),
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: palette.text,
    },
    card: {
      backgroundColor: palette.card,
      borderRadius: radius.lg,
      padding: spacing(1.5),
      marginBottom: spacing(1.5),
      ...shadow.card,
      borderWidth: 1,
      borderColor: palette.border,
    },
    cardTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: palette.text,
    },
    cardDetail: {
      color: palette.muted,
      marginTop: spacing(0.5),
    },
    cardMeta: {
      color: palette.muted,
      marginTop: spacing(0.75),
      fontSize: 12,
    },
    emptyBox: {
      padding: spacing(3),
      alignItems: 'center',
      backgroundColor: palette.card,
      borderRadius: radius.lg,
      ...shadow.sm,
    },
    emptyText: {
      color: palette.muted,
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
    modalTitle: {
      fontSize: 20,
      fontWeight: '800',
      color: palette.text,
    },
    modalBody: {
      fontSize: 16,
      color: palette.text,
      lineHeight: 24,
    },
    modalMeta: {
      fontSize: 12,
      color: palette.muted,
      marginTop: spacing(1),
    },
  });
