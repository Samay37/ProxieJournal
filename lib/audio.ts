// lib/audio.ts
// Microphone permission handling, audio-mode setup, and safe local file
// cleanup. Recording/playback state itself lives inside the React
// components that use expo-audio's hooks directly, since hooks can only
// be called from components.
import { Alert } from "react-native";
import { AudioModule, setAudioModeAsync } from "expo-audio";
import { File } from "expo-file-system";

export async function ensureRecordingPermission(): Promise<boolean> {
  try {
    const current = await AudioModule.getRecordingPermissionsAsync();
    if (current.granted) return true;

    const requested = await AudioModule.requestRecordingPermissionsAsync();
    if (!requested.granted) {
      Alert.alert(
        "Microphone access needed",
        "Please allow microphone access to record a voice note."
      );
      return false;
    }
    return true;
  } catch (error) {
    console.error("ensureRecordingPermission failed:", error);
    Alert.alert("Error", "Could not access the microphone.");
    return false;
  }
}

export async function prepareAudioMode(): Promise<void> {
  try {
    await setAudioModeAsync({
      allowsRecording: true,
      playsInSilentMode: true,
    });
  } catch (error) {
    console.error("prepareAudioMode failed:", error);
  }
}

// Deletes a locally stored audio file. Never throws — safe to call even if
// the file was already removed, so callers don't need their own try/catch.
export function deleteAudioFile(uri: string | null | undefined): void {
  if (!uri) return;
  try {
    const file = new File(uri);
    if (file.exists) {
      file.delete();
    }
  } catch (error) {
    console.warn("Could not delete audio file (continuing):", error);
  }
}

export function formatDuration(totalSeconds: number): string {
  const safeSeconds = Number.isFinite(totalSeconds)
    ? Math.max(0, totalSeconds)
    : 0;
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = Math.floor(safeSeconds % 60);
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}