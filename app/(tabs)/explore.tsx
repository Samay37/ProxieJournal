// app/(tabs)/explore.tsx

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

type FeatureCardProps = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
};

function FeatureCard({
  icon,
  title,
  description,
}: FeatureCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.iconContainer}>
        <Ionicons
          name={icon}
          size={22}
          color="#3D3A32"
        />
      </View>

      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>
          {title}
        </Text>

        <Text style={styles.cardDescription}>
          {description}
        </Text>
      </View>
    </View>
  );
}

export default function ExploreScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* HEADER */}

        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Ionicons
              name="book-outline"
              size={30}
              color="#3D3A32"
            />
          </View>

          <Text style={styles.heading}>
            Explore
          </Text>

          <Text style={styles.subtitle}>
            Discover what you can do with ProxieJournal
          </Text>
        </View>

        {/* ABOUT */}

        <View style={styles.aboutCard}>
          <Text style={styles.aboutTitle}>
            ProxieJournal
          </Text>

          <Text style={styles.aboutText}>
            A simple offline-first personal journal
            designed to keep your memories, thoughts,
            voice notes, images and files together in
            one place.
          </Text>
        </View>

        {/* FEATURES */}

        <Text style={styles.sectionTitle}>
          Features
        </Text>

        <FeatureCard
          icon="cloud-offline-outline"
          title="Offline First"
          description="Create, edit, view and delete journal entries without an internet connection."
        />

        <FeatureCard
          icon="lock-closed-outline"
          title="Local & Private"
          description="Your journal data is stored locally on your device using SQLite."
        />

        <FeatureCard
          icon="mic-outline"
          title="Voice Notes"
          description="Record, play, replace and remove voice recordings attached to your entries."
        />

        <FeatureCard
          icon="images-outline"
          title="Images"
          description="Capture photos with the camera or select images from your gallery."
        />

        <FeatureCard
          icon="document-attach-outline"
          title="Files & PDFs"
          description="Attach documents and PDF files to your journal entries."
        />

        <FeatureCard
          icon="sync-outline"
          title="Cloud Sync Ready"
          description="Journal entries include sync status support for future cloud synchronization."
        />

        {/* HOW IT WORKS */}

        <Text style={styles.sectionTitle}>
          How It Works
        </Text>

        <View style={styles.stepsCard}>
          <View style={styles.step}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>
                1
              </Text>
            </View>

            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>
                Create an Entry
              </Text>

              <Text style={styles.stepText}>
                Tap the + button and write your
                journal entry.
              </Text>
            </View>
          </View>

          <View style={styles.step}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>
                2
              </Text>
            </View>

            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>
                Add Memories
              </Text>

              <Text style={styles.stepText}>
                Add tags, voice notes, images or
                files to your entry.
              </Text>
            </View>
          </View>

          <View style={styles.step}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>
                3
              </Text>
            </View>

            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>
                Save Locally
              </Text>

              <Text style={styles.stepText}>
                Your journal remains available
                even when you are offline.
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.version}>
          ProxieJournal · Version 1.0.0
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

  content: {
    paddingHorizontal: 20,
    paddingTop:
      Platform.OS === "android" ? 30 : 24,
    paddingBottom: 40,
  },

  header: {
    marginBottom: 22,
  },

  headerIcon: {
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: "#F1EEE3",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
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
    marginTop: 5,
    lineHeight: 20,
  },

  aboutCard: {
    backgroundColor: "#3D3A32",
    borderRadius: 18,
    padding: 20,
    marginBottom: 26,
  },

  aboutTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 8,
  },

  aboutText: {
    fontSize: 14,
    color: "#E9E5DA",
    lineHeight: 21,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#2B2A26",
    marginBottom: 12,
  },

  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#EAE6DC",
    padding: 14,
    marginBottom: 10,
  },

  iconContainer: {
    width: 46,
    height: 46,
    borderRadius: 13,
    backgroundColor: "#F1EEE3",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  cardContent: {
    flex: 1,
  },

  cardTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#2B2A26",
    marginBottom: 3,
  },

  cardDescription: {
    fontSize: 13,
    color: "#8A8578",
    lineHeight: 18,
  },

  stepsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#EAE6DC",
    padding: 16,
    marginBottom: 24,
  },

  step: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 18,
  },

  stepNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#F1EEE3",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  stepNumberText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#3D3A32",
  },

  stepContent: {
    flex: 1,
  },

  stepTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#2B2A26",
    marginBottom: 3,
  },

  stepText: {
    fontSize: 13,
    color: "#8A8578",
    lineHeight: 18,
  },

  version: {
    textAlign: "center",
    fontSize: 12,
    color: "#A8A192",
    marginTop: 4,
  },
});