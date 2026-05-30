import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  Modal,
  Alert,
} from "react-native";
import { Stack, useRouter } from "expo-router";
import { colors, commonStyles, buttonStyles } from "@/styles/commonStyles";
import { useAuth } from "@/contexts/AuthContext";
import { IconSymbol } from "@/components/IconSymbol";

export default function ProfileScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    console.log("User confirmed logout");
    setLoggingOut(true);
    try {
      await signOut();
      console.log("Logout successful, navigating to sign in");
      setShowLogoutModal(false);
      router.replace("/auth/sign-in");
    } catch (error: any) {
      console.error("Logout failed:", error.message);
      setShowLogoutModal(false);
    } finally {
      setLoggingOut(false);
    }
  };

  const handleEditProfile = () => {
    console.log("User tapped Edit Profile");
    Alert.alert("Edit Profile", "This feature is coming soon.");
  };

  const handleSettings = () => {
    console.log("User tapped Settings");
    // TODO: Implement settings functionality
  };

  if (!user) {
    return (
      <View style={[commonStyles.container, styles.centerContent]}>
        {/* <IconSymbol 
          ios_icon_name="person.circle" 
          android_material_icon_name="account-circle" 
          size={64} 
          color={colors.textSecondary} 
        /> */}
        <Text style={styles.notLoggedInText}>Not logged in</Text>
        <Pressable
          style={buttonStyles.primary}
          onPress={() => router.push("/auth/sign-in")}
        >
          <Text style={buttonStyles.text}>Sign In</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: "Profile",
        }}
      />
      <ScrollView
        style={commonStyles.container}
        contentContainerStyle={[
          styles.content,
          Platform.OS !== "ios" && styles.contentWithTabBar,
        ]}
      >
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <IconSymbol name="person.fill" size={80} color={colors.primary} />
          </View>
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.email}>{user.email}</Text>
          {user.schoolId && (
            <View style={styles.schoolIdBadge}>
              <Text style={styles.schoolIdText}>{user.schoolId}</Text>
            </View>
          )}
        </View>

        {/* Profile Info */}
        {(user.department || user.level) && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Academic Info</Text>
            <View style={styles.infoCard}>
              {user.department && (
                <View style={styles.infoRow}>
                  <IconSymbol
                    name="building.2.fill"
                    size={20}
                    color={colors.primary}
                  />
                  <Text style={styles.infoLabel}>Department</Text>
                  <Text style={styles.infoValue}>{user.department}</Text>
                </View>
              )}
              {user.level && (
                <View style={styles.infoRow}>
                  <IconSymbol
                    name="graduationcap.fill"
                    size={20}
                    color={colors.primary}
                  />
                  <Text style={styles.infoLabel}>Level</Text>
                  <Text style={styles.infoValue}>{user.level}</Text>
                </View>
              )}
            </View>
          </View>
        )}

        {/* Interests */}
        {user.interests && user.interests.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Interests</Text>
            <View style={styles.tags}>
              {user.interests.map((interest, index) => (
                <View key={index} style={styles.tag}>
                  <Text style={styles.tagText}>{interest}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Pressable style={styles.actionButton} onPress={handleEditProfile}>
            <IconSymbol
              name="pencil.circle.fill"
              size={24}
              color={colors.primary}
            />
            <Text style={styles.actionText}>Edit Profile</Text>
            <IconSymbol
              name="chevron.right"
              size={20}
              color={colors.textSecondary}
            />
          </Pressable>

          {/* <Pressable style={styles.actionButton} onPress={handleSettings}>
            <IconSymbol
              ios_icon_name="gear"
              android_material_icon_name="settings"
              size={24}
              color={colors.primary}
            /> 
            <Text style={styles.actionText}>Settings</Text>
            <IconSymbol
              ios_icon_name="chevron.right"
              android_material_icon_name="chevron-right"
              size={20}
              color={colors.textSecondary}
            /> 
          </Pressable> */}

          <Pressable
            style={[styles.actionButton, styles.logoutButton]}
            onPress={() => setShowLogoutModal(true)}
          >
            <IconSymbol name="arrow.right" size={24} color={colors.error} />
            <Text style={[styles.actionText, styles.logoutText]}>Log Out</Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Logout Confirmation Modal */}
      <Modal
        visible={showLogoutModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowLogoutModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Log Out</Text>
            <Text style={styles.modalMessage}>
              Are you sure you want to log out?
            </Text>
            <View style={styles.modalButtons}>
              <Pressable
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => setShowLogoutModal(false)}
                disabled={loggingOut}
              >
                <Text style={styles.modalButtonTextCancel}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.modalButton, styles.modalButtonConfirm]}
                onPress={handleLogout}
                disabled={loggingOut}
              >
                <Text style={styles.modalButtonTextConfirm}>
                  {loggingOut ? "Logging out..." : "Log Out"}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    paddingBottom: 16,
  },
  contentWithTabBar: {
    paddingBottom: 100,
  },
  centerContent: {
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
  },
  notLoggedInText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
    marginTop: 16,
  },
  profileHeader: {
    alignItems: "center",
    paddingVertical: 20,
    backgroundColor: "#F2F2F7",
    borderRadius: 14,
    marginBottom: 24,
  },
  avatarContainer: {
    marginBottom: 14,
  },
  name: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 4,
  },
  email: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  schoolIdBadge: {
    backgroundColor: colors.primary + "15",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    marginTop: 8,
  },
  schoolIdText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.primary,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: "#F2F2F7",
    borderRadius: 12,
    padding: 14,
    gap: 14,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  infoLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    flex: 1,
  },
  infoValue: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
  },
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  tag: {
    backgroundColor: "#F2F2F7",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 0,
  },
  tagText: {
    fontSize: 13,
    color: colors.text,
    fontWeight: "500",
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F2F2F7",
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    gap: 12,
  },
  actionText: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
    flex: 1,
  },
  logoutButton: {
    borderWidth: 0,
    backgroundColor: "#FEF2F2",
  },
  logoutText: {
    color: colors.error,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modalContent: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 24,
    width: "100%",
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 12,
  },
  modalMessage: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 24,
    lineHeight: 22,
  },
  modalButtons: {
    flexDirection: "row",
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  modalButtonCancel: {
    backgroundColor: colors.border,
  },
  modalButtonConfirm: {
    backgroundColor: colors.error,
  },
  modalButtonTextCancel: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  modalButtonTextConfirm: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.card,
  },
});
