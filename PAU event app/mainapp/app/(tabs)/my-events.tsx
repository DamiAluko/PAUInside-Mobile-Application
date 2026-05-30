import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  Modal,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack, useRouter } from "expo-router";
import { colors, commonStyles } from "@/styles/commonStyles";
import { useAuth } from "@/contexts/AuthContext";
import { useEvents } from "@/hooks/useEvents";
import EventCard from "@/components/EventCard";
import { IconSymbol } from "@/components/IconSymbol";

type TabType = "upcoming" | "past";

export default function MyEventsScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const {
    getRegisteredEvents,
    registrations,
    cancelRegistration,
    loading,
    error,
  } = useEvents();
  const [activeTab, setActiveTab] = useState<TabType>("upcoming");
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackEventId, setFeedbackEventId] = useState<string | null>(null);
  const [rating, setRating] = useState(0);
  const [feedbackComment, setFeedbackComment] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);

  const registeredEvents = user ? getRegisteredEvents(user.id) : [];

  const { upcomingEvents, pastEvents } = useMemo(() => {
    const now = new Date();
    const upcoming = registeredEvents.filter((event) => {
      const eventDate = new Date(event.date);
      return eventDate >= now;
    });
    const past = registeredEvents.filter((event) => {
      const eventDate = new Date(event.date);
      return eventDate < now;
    });

    //console.log('MyEvents: Filtered events - Upcoming:', upcoming.length, 'Past:', past.length);
    return { upcomingEvents: upcoming, pastEvents: past };
  }, [registeredEvents]);

  const displayEvents = activeTab === "upcoming" ? upcomingEvents : pastEvents;

  const handleCancelRegistration = (eventId: string) => {
    //console.log("User tapped Cancel Registration for event:", eventId);
    setSelectedEventId(eventId);
    setShowCancelModal(true);
  };

  const confirmCancelRegistration = () => {
    if (selectedEventId) {
      const registration = registrations.find(
        (r) => r.eventId === selectedEventId && r.userId === user?.id,
      );

      if (registration) {
        const success = cancelRegistration(registration.id);
        if (success) {
          console.log(
            "Successfully cancelled registration for event:",
            selectedEventId,
          );
        }
      }
    }
    setShowCancelModal(false);
    setSelectedEventId(null);
  };

  const handleViewTicket = (eventId: string) => {
    //console.log("User tapped View Ticket for event:", eventId);

    if (!user) {
      console.error("No user found");
      return;
    }

    const registration = registrations.find(
      (r) => r.eventId === eventId && r.userId === user.id,
    );

    if (registration) {
      //console.log("Navigating to ticket:", registration.id);
      router.push(`/ticket/${registration.id}`);
    } else {
      console.error("No registration found for event:", eventId);
    }
  };

  const handleRateEvent = (eventId: string) => {
    //console.log("User tapped Rate Event for event:", eventId);
    setFeedbackEventId(eventId);
    setRating(0);
    setFeedbackComment("");
    setIsAnonymous(false);
    setShowFeedbackModal(true);
  };

  const submitFeedback = () => {
    if (feedbackEventId && rating > 0) {
      console.log("Submitting feedback for event:", feedbackEventId, {
        rating,
        comment: feedbackComment,
        anonymous: isAnonymous,
      });
      setShowFeedbackModal(false);
      setFeedbackEventId(null);
      setRating(0);
      setFeedbackComment("");
      setIsAnonymous(false);
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: "My Events",
          headerShown: Platform.OS !== "android",
        }}
      />
      <SafeAreaView style={commonStyles.container}>
        <View style={styles.tabsContainer}>
          <Pressable
            style={[styles.tab, activeTab === "upcoming" && styles.tabActive]}
            onPress={() => setActiveTab("upcoming")}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "upcoming" && styles.tabTextActive,
              ]}
            >
              Upcoming
            </Text>
            {upcomingEvents.length > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{upcomingEvents.length}</Text>
              </View>
            )}
          </Pressable>

          <Pressable
            style={[styles.tab, activeTab === "past" && styles.tabActive]}
            onPress={() => setActiveTab("past")}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "past" && styles.tabTextActive,
              ]}
            >
              Past
            </Text>
            {pastEvents.length > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{pastEvents.length}</Text>
              </View>
            )}
          </Pressable>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.content,
            Platform.OS !== "ios" && styles.contentWithTabBar,
          ]}
          showsVerticalScrollIndicator={false}
        >
          {displayEvents.length === 0 ? (
            <View style={styles.emptyState}>
              <IconSymbol
                name={activeTab === "upcoming" ? "calendar" : "clock"}
                size={64}
                color={colors.textSecondary}
              />
              <Text style={styles.emptyTitle}>
                {activeTab === "upcoming"
                  ? "No Upcoming Events"
                  : "No Past Events"}
              </Text>
              <Text style={styles.emptyText}>
                {activeTab === "upcoming"
                  ? "Register for events to see them here"
                  : "Events you've attended will appear here"}
              </Text>
            </View>
          ) : (
            displayEvents.map((event) => {
              const registration = registrations.find(
                (r) => r.eventId === event.id && r.userId === user?.id,
              );

              return (
                <View key={event.id} style={styles.eventContainer}>
                  <EventCard event={event} />
                  <View style={styles.actionsContainer}>
                    <Pressable
                      style={styles.actionButton}
                      onPress={() => handleViewTicket(event.id)}
                    >
                      <IconSymbol
                        name="qrcode"
                        size={20}
                        color={colors.primary}
                      />
                      <Text style={styles.actionText}>View Ticket</Text>
                    </Pressable>

                    {activeTab === "upcoming" && (
                      <Pressable
                        style={[styles.actionButton, styles.cancelButton]}
                        onPress={() => handleCancelRegistration(event.id)}
                      >
                        <IconSymbol
                          name="xmark"
                          size={20}
                          color={colors.error}
                        />
                        <Text style={[styles.actionText, styles.cancelText]}>
                          Cancel
                        </Text>
                      </Pressable>
                    )}

                    {activeTab === "past" && (
                      <Pressable
                        style={styles.actionButton}
                        onPress={() => handleRateEvent(event.id)}
                      >
                        <IconSymbol
                          name="star"
                          size={20}
                          color={colors.highlight}
                        />
                        <Text style={styles.actionText}>Rate Event</Text>
                      </Pressable>
                    )}
                  </View>
                </View>
              );
            })
          )}
        </ScrollView>

        <Modal
          visible={showCancelModal}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setShowCancelModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <IconSymbol
                name="exclamationmark.triangle.fill"
                size={48}
                color={colors.error}
              />
              <Text style={styles.modalTitle}>Cancel Registration</Text>
              <Text style={styles.modalMessage}>
                Are you sure you want to cancel your registration for this
                event?
              </Text>
              <View style={styles.modalButtons}>
                <Pressable
                  style={[styles.modalButton, styles.modalButtonSecondary]}
                  onPress={() => setShowCancelModal(false)}
                >
                  <Text style={styles.modalButtonTextSecondary}>
                    No, Keep It
                  </Text>
                </Pressable>
                <Pressable
                  style={[styles.modalButton, styles.modalButtonPrimary]}
                  onPress={confirmCancelRegistration}
                >
                  <Text style={styles.modalButtonTextPrimary}>Yes, Cancel</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>

        <Modal
          visible={showFeedbackModal}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setShowFeedbackModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, styles.feedbackModal]}>
              <View style={styles.feedbackHeader}>
                <Text style={styles.modalTitle}>Rate This Event</Text>
                <Pressable onPress={() => setShowFeedbackModal(false)}>
                  <IconSymbol
                    name="xmark"
                    size={28}
                    color={colors.textSecondary}
                  />
                </Pressable>
              </View>

              <View style={styles.ratingContainer}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Pressable
                    key={star}
                    onPress={() => setRating(star)}
                    style={styles.starButton}
                  >
                    <IconSymbol
                      name={rating >= star ? "star.fill" : "star"}
                      size={40}
                      color={
                        rating >= star ? colors.highlight : colors.textSecondary
                      }
                    />
                  </Pressable>
                ))}
              </View>

              <View style={styles.feedbackInputContainer}>
                <Text style={styles.feedbackLabel}>
                  Your Feedback (Optional)
                </Text>
                <TextInput
                  style={styles.textArea}
                  placeholder="Share your experience..."
                  placeholderTextColor={colors.textSecondary}
                  multiline
                  numberOfLines={4}
                  value={feedbackComment}
                  onChangeText={setFeedbackComment}
                  textAlignVertical="top"
                />
              </View>

              <Pressable
                style={styles.checkboxContainer}
                onPress={() => setIsAnonymous(!isAnonymous)}
              >
                <View
                  style={[
                    styles.checkbox,
                    isAnonymous && styles.checkboxChecked,
                  ]}
                >
                  {isAnonymous && (
                    <IconSymbol
                      name="checkmark"
                      size={16}
                      color={colors.card}
                    />
                  )}
                </View>
                <Text style={styles.checkboxLabel}>Keep me anonymous</Text>
              </Pressable>

              <Pressable
                style={[
                  styles.submitButton,
                  rating === 0 && styles.submitButtonDisabled,
                ]}
                onPress={submitFeedback}
                disabled={rating === 0}
              >
                <Text style={styles.submitButtonText}>Submit Feedback</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
  },
  contentWithTabBar: {
    paddingBottom: 100,
  },
  tabsContainer: {
    flexDirection: "row",
    backgroundColor: "#F2F2F7",
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 10,
    padding: 3,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  tabActive: {
    backgroundColor: colors.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  tabTextActive: {
    color: "#FFFFFF",
  },
  badge: {
    backgroundColor: colors.secondary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    minWidth: 20,
    alignItems: "center",
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  eventContainer: {
    marginBottom: 6,
  },
  actionsContainer: {
    flexDirection: "row",
    gap: 10,
    marginTop: -6,
    marginBottom: 16,
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F2F2F7",
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  cancelButton: {
    backgroundColor: "#FEF2F2",
  },
  actionText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.primary,
  },
  cancelText: {
    color: colors.error,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 80,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.text,
    marginTop: 24,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 24,
    width: "100%",
    maxWidth: 400,
    alignItems: "center",
    boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.3)",
    elevation: 10,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  modalMessage: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 24,
  },
  modalButtons: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  modalButtonSecondary: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalButtonPrimary: {
    backgroundColor: colors.error,
  },
  modalButtonTextSecondary: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  modalButtonTextPrimary: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.card,
  },
  feedbackModal: {
    alignItems: "stretch",
    maxWidth: 500,
  },
  feedbackHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    marginBottom: 24,
  },
  ratingContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginBottom: 24,
  },
  starButton: {
    padding: 4,
  },
  feedbackInputContainer: {
    width: "100%",
    marginBottom: 20,
  },
  feedbackLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 8,
  },
  textArea: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 12,
    minHeight: 100,
    borderWidth: 1,
    borderColor: colors.border,
    fontSize: 16,
    color: colors.text,
    lineHeight: 24,
  },
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
    alignSelf: "flex-start",
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.border,
    marginRight: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkboxLabel: {
    fontSize: 16,
    color: colors.text,
  },
  submitButton: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    width: "100%",
  },
  submitButtonDisabled: {
    backgroundColor: colors.textSecondary,
    opacity: 0.5,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.card,
  },
});
