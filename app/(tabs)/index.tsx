// app/(tabs)/index.tsx
import React, { useCallback, useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Platform,
  ListRenderItem,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { Note, getAllNotes } from "../../lib/notes";

// ---------- Helpers ----------
function formatTimestamp(ms: number): string {
  const date = new Date(ms);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday = date.toDateString() === yesterday.toDateString();

  const time = date.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });

  if (isToday) return `Today, ${time}`;
  if (isYesterday) return `Yesterday, ${time}`;

  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}

function getPreview(body: string, maxLength = 90): string {
  if (body.length <= maxLength) return body;
  return body.slice(0, maxLength).trimEnd() + "…";
}

// ---------- Note Card ----------
function NoteCard({
  note,
  onPress,
}: {
  note: Note;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`Open note: ${note.title}`}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {note.title}
        </Text>

        <Text style={styles.cardDate}>
          {formatTimestamp(note.createdAt)}
        </Text>
      </View>

      <Text style={styles.cardBody} numberOfLines={2}>
        {getPreview(note.body)}
      </Text>

      <View style={styles.cardFooter}>
        <View style={styles.tagRow}>
          {note.tags.slice(0, 2).map((tag) => (
            <View key={tag} style={styles.tagChip}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>

        <View style={styles.attachmentRow}>
          {note.hasAudio && (
            <Ionicons
              name="mic"
              size={15}
              color="#8A8578"
              style={styles.attachmentIcon}
            />
          )}

          {note.hasImage && (
            <Ionicons
              name="image"
              size={15}
              color="#8A8578"
              style={styles.attachmentIcon}
            />
          )}

          {note.hasFile && (
            <Ionicons
              name="document-text"
              size={15}
              color="#8A8578"
              style={styles.attachmentIcon}
            />
          )}

          {!note.synced && (
            <View style={styles.unsyncedDot} />
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

// ---------- Empty State ----------
function EmptyState() {
  return (
    <View style={styles.emptyState}>
      <Ionicons
        name="book-outline"
        size={48}
        color="#C9C2B4"
      />

      <Text style={styles.emptyTitle}>
        No entries yet
      </Text>

      <Text style={styles.emptySubtitle}>
        Tap the + button below to write your first journal entry.
      </Text>
    </View>
  );
}

// ---------- Screen ----------
export default function HomeScreen() {
  const [searchQuery, setSearchQuery] = useState("");
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNotes = useCallback(async () => {
    try {
      const data = await getAllNotes();
      setNotes(data);
    } catch (error) {
      Alert.alert(
        "Error",
        "Could not load your journal entries."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadNotes();
    }, [loadNotes])
  );

  const visibleNotes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return notes;

    return notes.filter(
      (note) =>
        note.title.toLowerCase().includes(query) ||
        note.body.toLowerCase().includes(query) ||
        note.tags.some((tag) =>
          tag.toLowerCase().includes(query)
        )
    );
  }, [notes, searchQuery]);

  const handleOpenNote = (noteId: string) => {
    router.push(`/note/${noteId}`);
  };

  const handleCreateNote = () => {
    router.push("/note/edit/new");
  };

  const renderItem: ListRenderItem<Note> = ({
    item,
  }) => (
    <NoteCard
      note={item}
      onPress={() => handleOpenNote(item.id)}
    />
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.heading}>
          My Journal
        </Text>

        <Text style={styles.subtitle}>
          {visibleNotes.length}{" "}
          {visibleNotes.length === 1
            ? "entry"
            : "entries"}{" "}
          · keep writing
        </Text>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons
          name="search"
          size={18}
          color="#9B9484"
          style={styles.searchIcon}
        />

        <TextInput
          style={styles.searchInput}
          placeholder="Search entries or tags"
          placeholderTextColor="#A8A192"
          value={searchQuery}
          onChangeText={setSearchQuery}
          returnKeyType="search"
          accessibilityLabel="Search journal entries"
        />

        {searchQuery.length > 0 && (
          <TouchableOpacity
            onPress={() => setSearchQuery("")}
            hitSlop={{
              top: 8,
              bottom: 8,
              left: 8,
              right: 8,
            }}
            accessibilityLabel="Clear search"
          >
            <Ionicons
              name="close-circle"
              size={18}
              color="#A8A192"
            />
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator
            size="large"
            color="#3D3A32"
          />
        </View>
      ) : (
        <FlatList
          data={visibleNotes}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={
            visibleNotes.length === 0
              ? styles.listEmptyContainer
              : styles.listContainer
          }
          ListEmptyComponent={EmptyState}
          showsVerticalScrollIndicator={false}
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={handleCreateNote}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel="Create new note"
      >
        <Ionicons
          name="add"
          size={28}
          color="#FFFFFF"
        />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

// ---------- Styles ----------
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F7F5F0",
  },

  // ONLY CHANGE: header is slightly lower
  header: {
    paddingHorizontal: 20,
    paddingTop:
      Platform.OS === "android" ? 30 : 24,
    paddingBottom: 12,
  },

  heading: {
    fontSize: 28,
    fontWeight: "700",
    color: "#2B2A26",
    letterSpacing: 0.2,
  },

  subtitle: {
    fontSize: 14,
    color: "#8A8578",
    marginTop: 4,
  },

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    marginHorizontal: 20,
    marginBottom: 12,
    paddingHorizontal: 14,
    height: 46,
    borderWidth: 1,
    borderColor: "#EAE6DC",
  },

  searchIcon: {
    marginRight: 8,
  },

  searchInput: {
    flex: 1,
    fontSize: 15,
    color: "#2B2A26",
    height: "100%",
  },

  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },

  listEmptyContainer: {
    flexGrow: 1,
    paddingBottom: 100,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#F0EDE4",
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 6,
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#2B2A26",
    flex: 1,
    marginRight: 8,
  },

  cardDate: {
    fontSize: 12,
    color: "#A8A192",
  },

  cardBody: {
    fontSize: 14,
    color: "#6B6656",
    lineHeight: 20,
    marginBottom: 12,
  },

  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  tagRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    flex: 1,
  },

  tagChip: {
    backgroundColor: "#F1EEE3",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginRight: 6,
  },

  tagText: {
    fontSize: 11,
    color: "#7A7562",
    fontWeight: "500",
  },

  attachmentRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  attachmentIcon: {
    marginLeft: 6,
  },

  unsyncedDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#D9A441",
    marginLeft: 8,
  },

  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: "#2B2A26",
    marginTop: 14,
  },

  emptySubtitle: {
    fontSize: 14,
    color: "#8A8578",
    textAlign: "center",
    marginTop: 6,
    lineHeight: 20,
  },

  fab: {
    position: "absolute",
    right: 20,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#3D3A32",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
});