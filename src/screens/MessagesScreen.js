import { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MessageCard from '../components/MessageCard';
import SchoolBrand from '../components/SchoolBrand';
import { useParentDataContext } from '../store/ParentDataContext';
import { useTheme } from '../store/ThemeContext';
import { radius, spacing } from '../utils/theme';

const filters = [
  { id: 'all', label: 'Todas' },
  { id: 'unread', label: 'Não lidas' },
];

export default function MessagesScreen() {
  const { dashboard, markMessageRead } = useParentDataContext();
  const { palette } = useTheme();
  const styles = themedStyles(palette);
  const [filter, setFilter] = useState(filters[0].id);
  const [selectedMessage, setSelectedMessage] = useState();

  const messages = useMemo(() => {
    const source = dashboard?.messages ?? [];
    if (filter === 'unread') {
      return source.filter((message) => message.unread);
    }
    return source;
  }, [dashboard?.messages, filter]);

  const openMessage = async (message) => {
    setSelectedMessage(message);
    if (message.unread) {
      await markMessageRead(message.id);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.listContainer}>
        <SchoolBrand />
        <Text style={styles.title}>Mensagens</Text>
        <View style={styles.filterRow}>
          {filters.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => setFilter(item.id)}
              style={[styles.filterChip, filter === item.id ? styles.filterChipActive : null]}
            >
              <Text style={[styles.filterLabel, filter === item.id ? styles.filterLabelActive : null]}>
                {item.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Pressable onPress={() => openMessage(item)}>
              <MessageCard message={item} />
            </Pressable>
          )}
          ListEmptyComponent={<Text style={styles.empty}>Sem mensagens para este filtro.</Text>}
          showsVerticalScrollIndicator={false}
        />
      </View>

      <Modal visible={!!selectedMessage} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{selectedMessage?.sender}</Text>
            <Text style={styles.modalTime}>
              {selectedMessage ? new Date(selectedMessage.timestamp).toLocaleString('pt-BR') : ''}
            </Text>
            <Text style={styles.modalBody}>{selectedMessage?.fullMessage ?? selectedMessage?.preview}</Text>
            <Pressable style={styles.modalClose} onPress={() => setSelectedMessage(undefined)}>
              <Text style={styles.modalCloseText}>Fechar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const themedStyles = (palette) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: palette.background,
    },
    listContainer: {
      flex: 1,
      padding: spacing(2),
      paddingBottom: spacing(4),
    },
    title: {
      fontSize: 24,
      fontWeight: '700',
      color: palette.text,
      marginTop: spacing(1),
    },
    filterRow: {
      flexDirection: 'row',
      marginVertical: spacing(2),
    },
    filterChip: {
      paddingVertical: spacing(0.75),
      paddingHorizontal: spacing(1.5),
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: palette.border,
      marginRight: spacing(1),
    },
    filterChipActive: {
      backgroundColor: '#DBEAFE',
      borderColor: palette.primary,
    },
    filterLabel: {
      color: palette.muted,
      fontWeight: '600',
    },
    filterLabelActive: {
      color: palette.primary,
    },
    empty: {
      color: palette.muted,
      marginTop: spacing(2),
    },
    modalBackdrop: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.3)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: spacing(2),
    },
    modalContent: {
      width: '100%',
      backgroundColor: palette.card,
      borderRadius: radius.lg,
      padding: spacing(2),
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: palette.text,
    },
    modalTime: {
      color: palette.muted,
      marginTop: spacing(0.5),
      marginBottom: spacing(1),
    },
    modalBody: {
      color: palette.text,
      marginBottom: spacing(2),
    },
    modalClose: {
      alignSelf: 'flex-end',
    },
    modalCloseText: {
      color: palette.primary,
      fontWeight: '700',
    },
  });
