// components/AudioPlayerButton.tsx
// A compact, self-contained play/pause row for a local audio file.
// Only ever mounted with a real `uri` — expo-audio has a documented Android
// crash when useAudioPlayer is initialized with a null source, so parent
// screens conditionally render this component instead of passing a
// possibly-null source into the hook.
//
// Note: expo-audio's `didJustFinish` status flag is unreliable on Android
// (doesn't always reset after a track ends), so instead of relying on it,
// playback position is checked against duration when Play is pressed —
// simpler and avoids that bug entirely.
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { formatDuration } from "../lib/audio";

export default function AudioPlayerButton({ uri }: { uri: string }) {
  const player = useAudioPlayer({ uri });
  const status = useAudioPlayerStatus(player);

  const duration = status.duration || 0;
  const position = status.currentTime || 0;

  const handleToggle = () => {
    if (status.playing) {
      player.pause();
      return;
    }
    // If playback previously reached (or nearly reached) the end, restart
    // from the beginning instead of doing nothing.
    if (duration > 0 && position >= duration - 0.15) {
      player.seekTo(0);
    }
    player.play();
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={handleToggle}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={status.playing ? "Pause voice note" : "Play voice note"}
    >
      <View style={styles.iconCircle}>
        <Ionicons name={status.playing ? "pause" : "play"} size={18} color="#FFFFFF" />
      </View>
      <View style={styles.info}>
        <Text style={styles.label}>Voice note</Text>
        <Text style={styles.time}>
          {formatDuration(position)} / {formatDuration(duration)}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#EAE6DC",
    paddingVertical: 10,
    paddingHorizontal: 12,
    flex: 1,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#3D3A32",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  info: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#2B2A26",
  },
  time: {
    fontSize: 12,
    color: "#A8A192",
    marginTop: 2,
  },
});