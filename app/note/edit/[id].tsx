// app/note/edit/[id].tsx

import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  Alert,
  ActivityIndicator,
  Image,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams, Stack } from "expo-router";

import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";

import {
  useAudioRecorder,
  useAudioRecorderState,
  RecordingPresets,
} from "expo-audio";

import {
  createNote,
  updateNote,
  getNoteById,
} from "../../../lib/notes";

import {
  ensureRecordingPermission,
  prepareAudioMode,
  deleteAudioFile,
  formatDuration,
} from "../../../lib/audio";

import AudioPlayerButton from "../../../components/AudioPlayerButton";

// ======================================================
// IMAGE ATTACHMENT
// ======================================================

function ImageAttachmentSection({
  imageUri,
  onSelected,
  onRemoved,
}: {
  imageUri: string | null;
  onSelected: (uri: string) => void;
  onRemoved: () => void;
}) {
  const [selecting, setSelecting] = useState(false);

  const chooseFromGallery = async () => {
    try {
      setSelecting(true);

      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission required",
          "Please allow photo library access to select an image."
        );
        return;
      }

      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],

          // IMPORTANT:
          // false = no crop screen after selecting image
          allowsEditing: false,

          quality: 0.8,
        });

      if (result.canceled) return;

      const asset = result.assets?.[0];

      if (asset?.uri) {
        onSelected(asset.uri);
      }
    } catch (error) {
      console.error("Gallery error:", error);

      Alert.alert(
        "Image selection failed",
        "Could not select the image. Please try again."
      );
    } finally {
      setSelecting(false);
    }
  };

  const takePhoto = async () => {
    try {
      setSelecting(true);

      const permission =
        await ImagePicker.requestCameraPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Camera permission required",
          "Please allow camera access to capture an image."
        );
        return;
      }

      const result =
        await ImagePicker.launchCameraAsync({
          mediaTypes: ["images"],

          // IMPORTANT:
          // false = no crop screen after taking photo
          allowsEditing: false,

          quality: 0.8,
        });

      if (result.canceled) return;

      const asset = result.assets?.[0];

      if (asset?.uri) {
        onSelected(asset.uri);
      }
    } catch (error) {
      console.error("Camera error:", error);

      Alert.alert(
        "Camera failed",
        "Could not capture the image. Please try again."
      );
    } finally {
      setSelecting(false);
    }
  };

  const handlePickImage = () => {
    Alert.alert(
      "Add Image",
      "Choose how you want to add the image.",
      [
        {
          text: "Camera",
          onPress: takePhoto,
        },
        {
          text: "Gallery",
          onPress: chooseFromGallery,
        },
        {
          text: "Cancel",
          style: "cancel",
        },
      ]
    );
  };

  const handleRemoveImage = () => {
    Alert.alert(
      "Remove image?",
      "This image will be removed from the journal entry.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Remove",
          style: "destructive",
          onPress: onRemoved,
        },
      ]
    );
  };

  return (
    <View style={styles.field}>
      <Text style={styles.label}>Image</Text>

      {imageUri ? (
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: imageUri }}
            style={styles.previewImage}
            resizeMode="cover"
          />

          <View style={styles.imageActions}>
            <TouchableOpacity
              style={styles.imageActionButton}
              onPress={handlePickImage}
              disabled={selecting}
            >
              <Ionicons
                name="refresh-outline"
                size={17}
                color="#3D3A32"
              />

              <Text style={styles.imageActionText}>
                Replace
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.imageActionButton}
              onPress={handleRemoveImage}
            >
              <Ionicons
                name="trash-outline"
                size={17}
                color="#C1554A"
              />

              <Text
                style={[
                  styles.imageActionText,
                  styles.dangerText,
                ]}
              >
                Remove
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <TouchableOpacity
          style={styles.imagePickerButton}
          onPress={handlePickImage}
          disabled={selecting}
          activeOpacity={0.85}
        >
          {selecting ? (
            <ActivityIndicator
              size="small"
              color="#3D3A32"
            />
          ) : (
            <Ionicons
              name="image-outline"
              size={20}
              color="#3D3A32"
            />
          )}

          <Text style={styles.imagePickerText}>
            {selecting
              ? "Opening…"
              : "Add an image"}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ======================================================
// FILE ATTACHMENT
// ======================================================

function FileAttachmentSection({
  fileUri,
  fileName,
  onSelected,
  onRemoved,
}: {
  fileUri: string | null;
  fileName: string | null;
  onSelected: (uri: string, name: string) => void;
  onRemoved: () => void;
}) {
  const [selecting, setSelecting] = useState(false);

  const handlePickFile = async () => {
    try {
      setSelecting(true);

      const result =
        await DocumentPicker.getDocumentAsync({
          type: "*/*",
          copyToCacheDirectory: true,
          multiple: false,
        });

      if (result.canceled) return;

      const asset = result.assets?.[0];

      if (asset?.uri) {
        onSelected(
          asset.uri,
          asset.name || "Attached file"
        );
      }
    } catch (error) {
      console.error("File picker error:", error);

      Alert.alert(
        "File selection failed",
        "Could not select the file. Please try again."
      );
    } finally {
      setSelecting(false);
    }
  };

  const handleRemoveFile = () => {
    Alert.alert(
      "Remove file?",
      `"${fileName || "Attached file"}" will be removed from this entry.`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Remove",
          style: "destructive",
          onPress: onRemoved,
        },
      ]
    );
  };

  return (
    <View style={styles.field}>
      <Text style={styles.label}>File</Text>

      {fileUri ? (
        <View style={styles.fileCard}>
          <View style={styles.fileIcon}>
            <Ionicons
              name="document-text-outline"
              size={24}
              color="#3D3A32"
            />
          </View>

          <View style={styles.fileInfo}>
            <Text
              style={styles.fileName}
              numberOfLines={2}
            >
              {fileName || "Attached file"}
            </Text>

            <Text style={styles.fileSubtitle}>
              File attached
            </Text>
          </View>

          <TouchableOpacity
            style={styles.fileAction}
            onPress={handleRemoveFile}
          >
            <Ionicons
              name="trash-outline"
              size={19}
              color="#C1554A"
            />
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity
          style={styles.filePickerButton}
          onPress={handlePickFile}
          disabled={selecting}
          activeOpacity={0.85}
        >
          {selecting ? (
            <ActivityIndicator
              size="small"
              color="#3D3A32"
            />
          ) : (
            <Ionicons
              name="document-attach-outline"
              size={20}
              color="#3D3A32"
            />
          )}

          <Text style={styles.filePickerText}>
            {selecting
              ? "Opening files…"
              : "Add a file / PDF"}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ======================================================
// VOICE NOTE
// ======================================================

function VoiceNoteSection({
  audioUri,
  onRecorded,
  onRemoved,
}: {
  audioUri: string | null;
  onRecorded: (uri: string) => void;
  onRemoved: () => void;
}) {
  const audioRecorder =
    useAudioRecorder(
      RecordingPresets.HIGH_QUALITY
    );

  const recorderState =
    useAudioRecorderState(
      audioRecorder
    );

  const [starting, setStarting] =
    useState(false);

  useEffect(() => {
    prepareAudioMode();
  }, []);

  const handleStart = async () => {
    const granted =
      await ensureRecordingPermission();

    if (!granted) return;

    setStarting(true);

    try {
      await audioRecorder.prepareToRecordAsync();
      audioRecorder.record();
    } catch (error) {
      console.error(
        "Failed to start recording:",
        error
      );

      Alert.alert(
        "Recording failed",
        "Could not start recording. Please try again."
      );
    } finally {
      setStarting(false);
    }
  };

  const handleStop = async () => {
    try {
      await audioRecorder.stop();

      const uri =
        audioRecorder.uri;

      if (uri) {
        if (
          audioUri &&
          audioUri !== uri
        ) {
          deleteAudioFile(audioUri);
        }

        onRecorded(uri);
      }
    } catch (error) {
      console.error(
        "Failed to stop recording:",
        error
      );

      Alert.alert(
        "Recording failed",
        "Could not save the recording. Please try again."
      );
    }
  };

  const handleRemove = () => {
    if (!audioUri) return;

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
          onPress: () => {
            deleteAudioFile(audioUri);
            onRemoved();
          },
        },
      ]
    );
  };

  return (
    <View style={styles.field}>
      <Text style={styles.label}>
        Voice Note
      </Text>

      {recorderState.isRecording ? (
        <View style={styles.recordingRow}>
          <View style={styles.recordingDot} />

          <Text style={styles.recordingText}>
            Recording…{" "}
            {formatDuration(
              (recorderState.durationMillis ?? 0) /
                1000
            )}
          </Text>

          <TouchableOpacity
            style={styles.stopButton}
            onPress={handleStop}
            activeOpacity={0.85}
          >
            <Ionicons
              name="stop"
              size={16}
              color="#FFFFFF"
            />
          </TouchableOpacity>
        </View>
      ) : audioUri ? (
        <View style={styles.audioRow}>
          <AudioPlayerButton
            uri={audioUri}
          />

          <TouchableOpacity
            onPress={handleStart}
            style={styles.smallAction}
            disabled={starting}
          >
            <Ionicons
              name="refresh"
              size={17}
              color="#6B6656"
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleRemove}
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
        <TouchableOpacity
          style={styles.recordButton}
          onPress={handleStart}
          activeOpacity={0.85}
          disabled={starting}
        >
          <Ionicons
            name="mic-outline"
            size={18}
            color="#3D3A32"
          />

          <Text style={styles.recordButtonText}>
            {starting
              ? "Starting…"
              : "Record a voice note"}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ======================================================
// SCREEN
// ======================================================

export default function NoteEditorScreen() {
  const { id } =
    useLocalSearchParams<{
      id: string;
    }>();

  const isEditMode =
    id !== "new";

  const [loadingNote, setLoadingNote] =
    useState(isEditMode);

  const [saving, setSaving] =
    useState(false);

  const [title, setTitle] =
    useState("");

  const [body, setBody] =
    useState("");

  const [tagsInput, setTagsInput] =
    useState("");

  const [audioUri, setAudioUri] =
    useState<string | null>(null);

  const [imageUri, setImageUri] =
    useState<string | null>(null);

  const [fileUri, setFileUri] =
    useState<string | null>(null);

  const [fileName, setFileName] =
    useState<string | null>(null);

  const [attemptedSave, setAttemptedSave] =
    useState(false);

  const originalAudioUriRef =
    useRef<string | null>(null);

  const savedRef =
    useRef(false);

  // ====================================================
  // LOAD EXISTING NOTE
  // ====================================================

  useEffect(() => {
    if (!isEditMode) {
      setLoadingNote(false);
      return;
    }

    let isActive = true;

    (async () => {
      try {
        const existing =
          await getNoteById(id);

        if (!isActive) return;

        if (!existing) {
          Alert.alert(
            "Not found",
            "This entry no longer exists."
          );

          router.back();
          return;
        }

        setTitle(existing.title);
        setBody(existing.body);

        setTagsInput(
          existing.tags.join(", ")
        );

        setAudioUri(
          existing.audioUri
        );

        setImageUri(
          existing.imageUri
        );

        setFileUri(
          existing.fileUri
        );

        setFileName(
          existing.fileName
        );

        originalAudioUriRef.current =
          existing.audioUri;
      } catch (error) {
        console.error(error);

        Alert.alert(
          "Error",
          "Could not load this entry."
        );

        router.back();
      } finally {
        if (isActive) {
          setLoadingNote(false);
        }
      }
    })();

    return () => {
      isActive = false;
    };
  }, [id, isEditMode]);

  // ====================================================
  // CLEAN UNSAVED AUDIO
  // ====================================================

  useEffect(() => {
    return () => {
      if (
        !savedRef.current &&
        audioUri &&
        audioUri !==
          originalAudioUriRef.current
      ) {
        deleteAudioFile(audioUri);
      }
    };
  }, [audioUri]);

  // ====================================================
  // VALIDATION
  // ====================================================

  const titleError =
    attemptedSave &&
    title.trim().length === 0
      ? "Title is required."
      : null;

  const bodyError =
    attemptedSave &&
    body.trim().length === 0
      ? "Write something before saving."
      : null;

  // ====================================================
  // SAVE
  // ====================================================

  const handleSave = async () => {
    setAttemptedSave(true);

    if (
      title.trim().length === 0 ||
      body.trim().length === 0
    ) {
      return;
    }

    const parsedTags =
      tagsInput
        .split(",")
        .map((tag) =>
          tag.trim()
        )
        .filter(
          (tag) =>
            tag.length > 0
        );

    setSaving(true);

    try {
      if (isEditMode) {
        await updateNote(id, {
          title,
          body,
          tags: parsedTags,
          audioUri,
          imageUri,
          fileUri,
          fileName,
        });
      } else {
        await createNote({
          title,
          body,
          tags: parsedTags,
          audioUri,
          imageUri,
          fileUri,
          fileName,
        });
      }

      savedRef.current = true;

      router.back();
    } catch (error) {
      console.error(
        "Save failed:",
        error
      );

      Alert.alert(
        "Save failed",
        "Something went wrong while saving your entry. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // ====================================================
  // LOADING
  // ====================================================

  if (loadingNote) {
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

  // ====================================================
  // UI
  // ====================================================

  return (
    <SafeAreaView
      style={styles.safeArea}
    >
      <Stack.Screen
        options={{
          headerShown: false,
        }}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={
          Platform.OS === "ios"
            ? "padding"
            : "height"
        }
      >
        {/* HEADER */}

        <View style={styles.header}>
          <TouchableOpacity
            onPress={() =>
              router.back()
            }
            style={styles.backButton}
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
              size={24}
              color="#2B2A26"
            />
          </TouchableOpacity>

          <Text style={styles.heading}>
            {isEditMode
              ? "Edit Entry"
              : "New Entry"}
          </Text>

          <View
            style={styles.headerSpacer}
          />
        </View>

        <ScrollView
          style={styles.flex}
          contentContainerStyle={
            styles.scrollContent
          }
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* TITLE */}

          <View style={styles.field}>
            <Text style={styles.label}>
              Title
            </Text>

            <TextInput
              style={[
                styles.input,
                titleError &&
                  styles.inputError,
              ]}
              placeholder="Give your entry a title"
              placeholderTextColor="#A8A192"
              value={title}
              onChangeText={setTitle}
              maxLength={100}
              accessibilityLabel="Note title"
            />

            {titleError && (
              <Text
                style={styles.errorText}
              >
                {titleError}
              </Text>
            )}
          </View>

          {/* ENTRY */}

          <View style={styles.field}>
            <Text style={styles.label}>
              Entry
            </Text>

            <TextInput
              style={[
                styles.input,
                styles.bodyInput,
                bodyError &&
                  styles.inputError,
              ]}
              placeholder="Write what's on your mind…"
              placeholderTextColor="#A8A192"
              value={body}
              onChangeText={setBody}
              multiline
              textAlignVertical="top"
              accessibilityLabel="Note body"
            />

            {bodyError && (
              <Text
                style={styles.errorText}
              >
                {bodyError}
              </Text>
            )}
          </View>

          {/* TAGS */}

          <View style={styles.field}>
            <Text style={styles.label}>
              Tags
            </Text>

            <TextInput
              style={styles.input}
              placeholder="e.g. travel, family, work"
              placeholderTextColor="#A8A192"
              value={tagsInput}
              onChangeText={setTagsInput}
              accessibilityLabel="Note tags"
            />

            <Text
              style={styles.helperText}
            >
              Separate tags with commas
            </Text>
          </View>

          {/* IMAGE */}

          <ImageAttachmentSection
            imageUri={imageUri}
            onSelected={
              setImageUri
            }
            onRemoved={() =>
              setImageUri(null)
            }
          />

          {/* FILE */}

          <FileAttachmentSection
            fileUri={fileUri}
            fileName={fileName}
            onSelected={(
              uri,
              name
            ) => {
              setFileUri(uri);
              setFileName(name);
            }}
            onRemoved={() => {
              setFileUri(null);
              setFileName(null);
            }}
          />

          {/* AUDIO */}

          <VoiceNoteSection
            audioUri={audioUri}
            onRecorded={
              setAudioUri
            }
            onRemoved={() =>
              setAudioUri(null)
            }
          />
        </ScrollView>

        {/* SAVE BUTTON */}

        <View style={styles.footer}>
          <TouchableOpacity
            style={[
              styles.saveButton,
              saving &&
                styles.saveButtonDisabled,
            ]}
            onPress={handleSave}
            activeOpacity={0.85}
            disabled={saving}
            accessibilityRole="button"
            accessibilityLabel="Save note"
          >
            {saving ? (
              <ActivityIndicator
                size="small"
                color="#FFFFFF"
              />
            ) : (
              <Text
                style={
                  styles.saveButtonText
                }
              >
                Save Entry
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ======================================================
// STYLES
// ======================================================

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F7F5F0",
  },

  centered: {
    alignItems: "center",
    justifyContent: "center",
  },

  flex: {
    flex: 1,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop:
      Platform.OS === "android"
        ? 12
        : 4,
    paddingBottom: 12,
  },

  backButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },

  headerSpacer: {
    width: 36,
  },

  heading: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2B2A26",
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },

  field: {
    marginBottom: 20,
  },

  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#8A8578",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },

  input: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#EAE6DC",
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: "#2B2A26",
  },

  bodyInput: {
    minHeight: 160,
    lineHeight: 22,
  },

  inputError: {
    borderColor: "#C1554A",
  },

  errorText: {
    fontSize: 12,
    color: "#C1554A",
    marginTop: 6,
  },

  helperText: {
    fontSize: 12,
    color: "#A8A192",
    marginTop: 6,
  },

  // IMAGE

  imagePickerButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#EAE6DC",
    borderStyle: "dashed",
    paddingVertical: 14,
  },

  imagePickerText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#3D3A32",
    marginLeft: 8,
  },

  imageContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#EAE6DC",
    overflow: "hidden",
  },

  previewImage: {
    width: "100%",
    height: 220,
  },

  imageActions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    paddingHorizontal: 10,
    paddingVertical: 8,
  },

  imageActionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 6,
    marginLeft: 6,
  },

  imageActionText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#3D3A32",
    marginLeft: 5,
  },

  dangerText: {
    color: "#C1554A",
  },

  // FILE

  filePickerButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#EAE6DC",
    borderStyle: "dashed",
    paddingVertical: 14,
  },

  filePickerText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#3D3A32",
    marginLeft: 8,
  },

  fileCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#EAE6DC",
    padding: 12,
  },

  fileIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: "#F1EEE3",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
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
    marginTop: 3,
  },

  fileAction: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },

  // AUDIO

  recordButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#EAE6DC",
    borderStyle: "dashed",
    paddingVertical: 14,
  },

  recordButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#3D3A32",
    marginLeft: 8,
  },

  recordingRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FBF0DE",
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },

  recordingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#C1554A",
    marginRight: 8,
  },

  recordingText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
    color: "#8A6A2F",
  },

  stopButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#C1554A",
    alignItems: "center",
    justifyContent: "center",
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

  // FOOTER

  footer: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: "#EAE6DC",
    backgroundColor: "#F7F5F0",
  },

  saveButton: {
    backgroundColor: "#3D3A32",
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: "center",
    justifyContent: "center",
  },

  saveButtonDisabled: {
    opacity: 0.6,
  },

  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});