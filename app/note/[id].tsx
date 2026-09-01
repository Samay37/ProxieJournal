// app/note/[id].tsx

import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Platform,
  Alert,
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  router,
  useLocalSearchParams,
  useFocusEffect,
  Stack,
} from "expo-router";
import * as Sharing from "expo-sharing";

import {
  Note,
  getNoteById,
  deleteNote,
  removeNoteAudio,
  removeNoteFile,
} from "../../lib/notes";

import AudioPlayerButton from "../../components/AudioPlayerButton";

function formatFullDateTime(ms: number): string {
  const date = new Date(ms);

  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function NoteDetailScreen() {
  const { id } =
    useLocalSearchParams<{ id: string }>();

  const [note, setNote] =
    useState<Note | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [notFound, setNotFound] =
    useState(false);

  const [deleting, setDeleting] =
    useState(false);

  const [imagePreviewVisible, setImagePreviewVisible] =
    useState(false);

  const [removingFile, setRemovingFile] =
    useState(false);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      (async () => {
        setLoading(true);
        setNotFound(false);

        try {
          const result =
            await getNoteById(id);

          if (!isActive) return;

          if (result) {
            setNote(result);
          } else {
            setNotFound(true);
          }
        } catch (error) {
          if (!isActive) return;

          Alert.alert(
            "Error",
            "Could not load this entry."
          );

          setNotFound(true);
        } finally {
          if (isActive) {
            setLoading(false);
          }
        }
      })();

      return () => {
        isActive = false;
      };
    }, [id])
  );

  const handleEdit = () => {
    router.push(`/note/edit/${id}`);
  };

  const handleDelete = () => {
    if (!note) return;

    Alert.alert(
      "Delete entry?",
      `"${note.title}" will be permanently deleted.`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setDeleting(true);

            try {
              await deleteNote(note.id);
              router.back();
            } catch (error) {
              Alert.alert(
                "Error",
                "Could not delete the entry."
              );

              setDeleting(false);
            }
          },
        },
      ]
    );
  };

  const handleRemoveAudio = () => {
    if (!note) return;

    Alert.alert(
      "Remove voice note?",
      "This recording will be deleted.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              await removeNoteAudio(note.id);

              const updated =
                await getNoteById(note.id);

              if (updated) {
                setNote(updated);
              }
            } catch (error) {
              Alert.alert(
                "Error",
                "Could not remove the voice note."
              );
            }
          },
        },
      ]
    );
  };

  const handleOpenFile = async () => {
    if (!note?.fileUri) return;

    try {
      const available =
        await Sharing.isAvailableAsync();

      if (!available) {
        Alert.alert(
          "File sharing unavailable",
          "This device cannot open or share this file."
        );
        return;
      }

      await Sharing.shareAsync(
        note.fileUri,
        {
          dialogTitle:
            note.fileName || "Open file",
        }
      );
    } catch (error) {
      console.error(
        "Failed to open file:",
        error
      );

      Alert.alert(
        "Cannot open file",
        "Could not open the attached file."
      );
    }
  };

  const handleRemoveFile = () => {
    if (!note?.fileUri) return;

    Alert.alert(
      "Remove file?",
      `"${note.fileName || "Attached file"}" will be removed from this entry.`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            setRemovingFile(true);

            try {
              await removeNoteFile(note.id);

              const updated =
                await getNoteById(note.id);

              if (updated) {
                setNote(updated);
              }
            } catch (error) {
              Alert.alert(
                "Error",
                "Could not remove the file."
              );
            } finally {
              setRemovingFile(false);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <SafeAreaView
        style={[
          styles.safeArea,
          styles.centered,
        ]}
      >
        <ActivityIndicator
          size="large"
          color="#3D3A32"
        />
      </SafeAreaView>
    );
  }

  if (notFound || !note) {
    return (
      <SafeAreaView
        style={[
          styles.safeArea,
          styles.centered,
        ]}
      >
        <Stack.Screen
          options={{ headerShown: false }}
        />

        <Ionicons
          name="alert-circle-outline"
          size={48}
          color="#C9C2B4"
        />

        <Text style={styles.notFoundTitle}>
          Entry not found
        </Text>

        <Text
          style={styles.notFoundSubtitle}
        >
          This journal entry may have been deleted.
        </Text>

        <TouchableOpacity
          style={styles.goBackButton}
          onPress={() => router.back()}
        >
          <Text
            style={styles.goBackButtonText}
          >
            Go back
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const wasEdited =
    note.updatedAt !== note.createdAt;

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen
        options={{ headerShown: false }}
      />

      {/* Header */}

      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.iconButton}
          hitSlop={{
            top: 10,
            bottom: 10,
            left: 10,
            right: 10,
          }}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons
            name="chevron-back"
            size={25}
            color="#2B2A26"
          />
        </TouchableOpacity>

        <View style={styles.headerActions}>
          <TouchableOpacity
            onPress={handleEdit}
            style={styles.iconButton}
            accessibilityRole="button"
            accessibilityLabel="Edit note"
          >
            <Ionicons
              name="pencil-outline"
              size={22}
              color="#2B2A26"
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleDelete}
            style={styles.iconButton}
            disabled={deleting}
            accessibilityRole="button"
            accessibilityLabel="Delete note"
          >
            {deleting ? (
              <ActivityIndicator
                size="small"
                color="#C1554A"
              />
            ) : (
              <Ionicons
                name="trash-outline"
                size={22}
                color="#C1554A"
              />
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={
          styles.scrollContent
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Title */}

        <Text style={styles.title}>
          {note.title}
        </Text>

        {/* Date */}

        <View style={styles.metaRow}>
          <Ionicons
            name="time-outline"
            size={14}
            color="#A8A192"
          />

          <Text style={styles.metaText}>
            Created{" "}
            {formatFullDateTime(
              note.createdAt
            )}
          </Text>
        </View>

        {wasEdited && (
          <View style={styles.metaRow}>
            <Ionicons
              name="create-outline"
              size={14}
              color="#A8A192"
            />

            <Text style={styles.metaText}>
              Updated{" "}
              {formatFullDateTime(
                note.updatedAt
              )}
            </Text>
          </View>
        )}

        {/* Badges */}

        <View style={styles.badgeRow}>
          <View
            style={[
              styles.syncBadge,
              note.synced
                ? styles.syncedBadge
                : styles.unsyncedBadge,
            ]}
          >
            <Ionicons
              name={
                note.synced
                  ? "cloud-done-outline"
                  : "cloud-offline-outline"
              }
              size={13}
              color={
                note.synced
                  ? "#3D7A54"
                  : "#B8862F"
              }
            />

            <Text
              style={[
                styles.syncBadgeText,
                {
                  color: note.synced
                    ? "#3D7A54"
                    : "#B8862F",
                },
              ]}
            >
              {note.synced
                ? "Synced"
                : "Not synced"}
            </Text>
          </View>

          {note.hasImage && (
            <View
              style={styles.attachmentBadge}
            >
              <Ionicons
                name="image"
                size={13}
                color="#6B6656"
              />

              <Text
                style={
                  styles.attachmentBadgeText
                }
              >
                Image
              </Text>
            </View>
          )}

          {note.hasAudio && (
            <View
              style={styles.attachmentBadge}
            >
              <Ionicons
                name="mic"
                size={13}
                color="#6B6656"
              />

              <Text
                style={
                  styles.attachmentBadgeText
                }
              >
                Audio
              </Text>
            </View>
          )}

          {note.hasFile && (
            <View
              style={styles.attachmentBadge}
            >
              <Ionicons
                name="document-text"
                size={13}
                color="#6B6656"
              />

              <Text
                style={
                  styles.attachmentBadgeText
                }
              >
                File
              </Text>
            </View>
          )}
        </View>

        {/* Tags */}

        {note.tags.length > 0 && (
          <View style={styles.tagRow}>
            {note.tags.map((tag) => (
              <View
                key={tag}
                style={styles.tagChip}
              >
                <Text
                  style={styles.tagText}
                >
                  {tag}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Image */}

        {note.imageUri && (
          <View style={styles.imageSection}>
            <Text
              style={styles.sectionLabel}
            >
              Image
            </Text>

            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() =>
                setImagePreviewVisible(
                  true
                )
              }
            >
              <Image
                source={{
                  uri: note.imageUri,
                }}
                style={styles.noteImage}
                resizeMode="cover"
              />

              <View
                style={styles.imageOverlay}
              >
                <Ionicons
                  name="expand-outline"
                  size={20}
                  color="#FFFFFF"
                />
              </View>
            </TouchableOpacity>
          </View>
        )}

        {/* Audio */}

        <View style={styles.audioSection}>
          <Text
            style={styles.audioSectionLabel}
          >
            Audio
          </Text>

          {note.audioUri ? (
            <View style={styles.audioRow}>
              <AudioPlayerButton
                uri={note.audioUri}
              />

              <TouchableOpacity
                onPress={handleRemoveAudio}
                style={styles.smallAction}
              >
                <Ionicons
                  name="trash-outline"
                  size={17}
                  color="#C1554A"
                />
              </TouchableOpacity>
            </View>
          ) : (
            <Text
              style={styles.noAudioText}
            >
              No audio attached.
            </Text>
          )}
        </View>

        {/* File */}

        {note.fileUri && (
          <View style={styles.fileSection}>
            <Text
              style={styles.sectionLabel}
            >
              File
            </Text>

            <View
              style={styles.fileCard}
            >
              <View
                style={styles.fileIcon}
              >
                <Ionicons
                  name="document-text-outline"
                  size={25}
                  color="#3D3A32"
                />
              </View>

              <View
                style={styles.fileInfo}
              >
                <Text
                  style={styles.fileName}
                  numberOfLines={2}
                >
                  {note.fileName ||
                    "Attached file"}
                </Text>

                <Text
                  style={styles.fileSubtitle}
                >
                  Attached document
                </Text>
              </View>
            </View>

            <View
              style={styles.fileButtons}
            >
              <TouchableOpacity
                style={styles.openFileButton}
                onPress={handleOpenFile}
                activeOpacity={0.85}
              >
                <Ionicons
                  name="open-outline"
                  size={18}
                  color="#FFFFFF"
                />

                <Text
                  style={
                    styles.openFileButtonText
                  }
                >
                  Open File
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={
                  styles.removeFileButton
                }
                onPress={handleRemoveFile}
                disabled={removingFile}
              >
                {removingFile ? (
                  <ActivityIndicator
                    size="small"
                    color="#C1554A"
                  />
                ) : (
                  <Ionicons
                    name="trash-outline"
                    size={18}
                    color="#C1554A"
                  />
                )}

                <Text
                  style={
                    styles.removeFileButtonText
                  }
                >
                  Remove
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={styles.divider} />

        {/* Body */}

        <Text style={styles.body}>
          {note.body}
        </Text>
      </ScrollView>

      {/* Image Preview */}

      <Modal
        visible={imagePreviewVisible}
        transparent
        animationType="fade"
        onRequestClose={() =>
          setImagePreviewVisible(false)
        }
      >
        <View
          style={styles.modalContainer}
        >
          <Pressable
            style={styles.modalCloseButton}
            onPress={() =>
              setImagePreviewVisible(
                false
              )
            }
          >
            <Ionicons
              name="close"
              size={28}
              color="#FFFFFF"
            />
          </Pressable>

          {note.imageUri && (
            <Image
              source={{
                uri: note.imageUri,
              }}
              style={
                styles.fullscreenImage
              }
              resizeMode="contain"
            />
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F7F5F0",
  },

  centered: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
  },

  /* HEADER */

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,

    // Buttons moved lower
    paddingTop:
      Platform.OS === "android"
        ? 32
        : 24,

    paddingBottom: 10,
    minHeight: 78,
    backgroundColor: "#F7F5F0",
  },

  headerActions: {
    flexDirection: "row",
    alignItems: "center",
  },

  iconButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 40,
  },

  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#2B2A26",
    lineHeight: 30,
    marginBottom: 12,
  },

  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },

  metaText: {
    fontSize: 13,
    color: "#A8A192",
    marginLeft: 6,
  },

  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 12,
    marginBottom: 4,
  },

  syncBadge: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 4,
    marginRight: 8,
    marginBottom: 8,
  },

  syncedBadge: {
    backgroundColor: "#E7F3EB",
  },

  unsyncedBadge: {
    backgroundColor: "#FBF0DE",
  },

  syncBadgeText: {
    fontSize: 12,
    fontWeight: "600",
    marginLeft: 4,
  },

  attachmentBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1EEE3",
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 4,
    marginRight: 8,
    marginBottom: 8,
  },

  attachmentBadgeText: {
    fontSize: 12,
    color: "#6B6656",
    fontWeight: "500",
    marginLeft: 4,
  },

  tagRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 8,
  },

  tagChip: {
    backgroundColor: "#F1EEE3",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginRight: 8,
    marginBottom: 8,
  },

  tagText: {
    fontSize: 12,
    color: "#7A7562",
    fontWeight: "500",
  },

  imageSection: {
    marginTop: 12,
    marginBottom: 12,
  },

  sectionLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#8A8578",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },

  noteImage: {
    width: "100%",
    height: 240,
    borderRadius: 14,
    backgroundColor: "#EAE6DC",
  },

  imageOverlay: {
    position: "absolute",
    right: 10,
    bottom: 10,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor:
      "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },

  audioSection: {
    marginTop: 12,
    marginBottom: 12,
  },

  audioSectionLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#8A8578",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },

  audioRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  smallAction: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 4,
  },

  noAudioText: {
    fontSize: 13,
    color: "#A8A192",
    fontStyle: "italic",
  },

  fileSection: {
    marginTop: 12,
    marginBottom: 12,
  },

  fileCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#EAE6DC",
    padding: 14,
  },

  fileIcon: {
    width: 46,
    height: 46,
    borderRadius: 11,
    backgroundColor: "#F1EEE3",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  fileInfo: {
    flex: 1,
  },

  fileName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#2B2A26",
  },

  fileSubtitle: {
    fontSize: 12,
    color: "#A8A192",
    marginTop: 4,
  },

  fileButtons: {
    flexDirection: "row",
    marginTop: 8,
  },

  openFileButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#3D3A32",
    borderRadius: 10,
    paddingVertical: 11,
    marginRight: 6,
  },

  openFileButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
    marginLeft: 6,
  },

  removeFileButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#EAE6DC",
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginLeft: 6,
  },

  removeFileButtonText: {
    color: "#C1554A",
    fontSize: 13,
    fontWeight: "600",
    marginLeft: 6,
  },

  divider: {
    height: 1,
    backgroundColor: "#EAE6DC",
    marginVertical: 16,
  },

  body: {
    fontSize: 16,
    lineHeight: 26,
    color: "#3A382F",
  },

  modalContainer: {
    flex: 1,
    backgroundColor:
      "rgba(0,0,0,0.96)",
    alignItems: "center",
    justifyContent: "center",
  },

  fullscreenImage: {
    width: "100%",
    height: "85%",
  },

  modalCloseButton: {
    position: "absolute",
    top:
      Platform.OS === "android"
        ? 35
        : 55,
    right: 18,
    zIndex: 10,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor:
      "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },

  notFoundTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: "#2B2A26",
    marginTop: 14,
  },

  notFoundSubtitle: {
    fontSize: 14,
    color: "#8A8578",
    textAlign: "center",
    marginTop: 6,
    lineHeight: 20,
  },

  goBackButton: {
    marginTop: 20,
    backgroundColor: "#3D3A32",
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },

  goBackButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
});