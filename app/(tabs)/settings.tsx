// app/(tabs)/settings.tsx

import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  Switch,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { getDatabase } from "../../lib/database";

export default function SettingsScreen() {
  const [cloudSyncEnabled, setCloudSyncEnabled] =
    useState(false);

  const handleToggleSync = (value: boolean) => {
    setCloudSyncEnabled(value);

    Alert.alert(
      value
        ? "Cloud Sync Enabled"
        : "Cloud Sync Disabled",
      value
        ? "Cloud sync is enabled. Notes will be ready for synchronization when an API is connected."
        : "Cloud sync has been disabled."
    );
  };

  const handleClearData = () => {
    Alert.alert(
      "Clear all local data?",
      "This will permanently delete all journal entries stored on this device. This action cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Clear Data",
          style: "destructive",
          onPress: async () => {
            try {
              const db = await getDatabase();

              await db.runAsync(
                "DELETE FROM notes;"
              );

              Alert.alert(
                "Data cleared",
                "All local journal entries have been deleted."
              );
            } catch (error) {
              console.error(error);

              Alert.alert(
                "Error",
                "Could not clear local data."
              );
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={
          styles.scrollContent
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}

        <View style={styles.header}>
          <Text style={styles.heading}>
            Settings
          </Text>

          <Text style={styles.subtitle}>
            Manage your journal
          </Text>
        </View>

        {/* Sync Section */}

        <Text style={styles.sectionTitle}>
          SYNC
        </Text>

        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.iconContainer}>
              <Ionicons
                name="cloud-outline"
                size={22}
                color="#3D3A32"
              />
            </View>

            <View style={styles.rowContent}>
              <Text style={styles.rowTitle}>
                Cloud Sync
              </Text>

              <Text style={styles.rowSubtitle}>
                Enable synchronization with the cloud
              </Text>
            </View>

            <Switch
              value={cloudSyncEnabled}
              onValueChange={
                handleToggleSync
            }
              trackColor={{
                false: "#D8D3C7",
                true: "#9D9889",
              }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Storage Section */}

        <Text style={styles.sectionTitle}>
          STORAGE
        </Text>

        <View style={styles.card}>
          <TouchableOpacity
            style={styles.row}
            onPress={handleClearData}
            activeOpacity={0.7}
          >
            <View
              style={[
                styles.iconContainer,
                styles.dangerIcon,
              ]}
            >
              <Ionicons
                name="trash-outline"
                size={22}
                color="#C1554A"
              />
            </View>

            <View style={styles.rowContent}>
              <Text
                style={[
                  styles.rowTitle,
                  styles.dangerText,
                ]}
              >
                Clear Local Data
              </Text>

              <Text style={styles.rowSubtitle}>
                Delete all journal entries stored on this device
              </Text>
            </View>

            <Ionicons
              name="chevron-forward"
              size={20}
              color="#A8A192"
            />
          </TouchableOpacity>
        </View>

        {/* About Section */}

        <Text style={styles.sectionTitle}>
          ABOUT
        </Text>

        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.iconContainer}>
              <Ionicons
                name="book-outline"
                size={22}
                color="#3D3A32"
              />
            </View>

            <View style={styles.rowContent}>
              <Text style={styles.rowTitle}>
                ProxieJournal
              </Text>

              <Text style={styles.rowSubtitle}>
                Offline-first personal journal
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>
              Storage
            </Text>

            <Text style={styles.infoValue}>
              SQLite
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>
              Sync status
            </Text>

            <Text style={styles.infoValue}>
              Local / Offline
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>
              Version
            </Text>

            <Text style={styles.infoValue}>
              1.0.0
            </Text>
          </View>
        </View>

        <Text style={styles.footerText}>
          Your journal data is stored locally on this device.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F7F5F0",
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },

  header: {
    paddingTop: 12,
    paddingBottom: 24,
  },

  heading: {
    fontSize: 28,
    fontWeight: "700",
    color: "#2B2A26",
  },

  subtitle: {
    fontSize: 14,
    color: "#8A8578",
    marginTop: 4,
  },

  sectionTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#8A8578",
    letterSpacing: 0.8,
    marginBottom: 8,
    marginTop: 12,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#EAE6DC",
    overflow: "hidden",
    marginBottom: 18,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
  },

  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 11,
    backgroundColor: "#F1EEE3",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  dangerIcon: {
    backgroundColor: "#FBEDEA",
  },

  rowContent: {
    flex: 1,
    marginRight: 10,
  },

  rowTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#2B2A26",
  },

  rowSubtitle: {
    fontSize: 12,
    color: "#8A8578",
    marginTop: 4,
    lineHeight: 17,
  },

  dangerText: {
    color: "#C1554A",
  },

  divider: {
    height: 1,
    backgroundColor: "#EAE6DC",
    marginHorizontal: 15,
  },

  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    paddingVertical: 11,
  },

  infoLabel: {
    fontSize: 13,
    color: "#8A8578",
  },

  infoValue: {
    fontSize: 13,
    fontWeight: "600",
    color: "#3D3A32",
  },

  footerText: {
    fontSize: 12,
    color: "#A8A192",
    textAlign: "center",
    lineHeight: 18,
    marginTop: 4,
    paddingHorizontal: 20,
  },
});