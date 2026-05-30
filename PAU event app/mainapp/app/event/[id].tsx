import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Pressable,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { colors, buttonStyles } from "@/styles/commonStyles";
import { useEvents } from "@/hooks/useEvents";
import { useAuth } from "@/contexts/AuthContext";
import { IconSymbol } from "@/components/IconSymbol";

export default function EventDetailsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const { events, registerForEvent, isRegistered, getRegistration } =
    useEvents();
  const [registering, setRegistering] = useState(false);

  const event = events.find((e) => e.id === id);
  const registered = event && user ? isRegistered(event.id, user.id) : false;
  const registration =
    event && user ? getRegistration(event.id, user.id) : null;

  if (!event) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Event not found</Text>
      </View>
    );
  }

  const handleRegister = async () => {
    console.log("User tapped Register button for event:", event.id);

    if (!user) {
      Alert.alert("Login Required", "Please log in to register for events");
      router.push("/auth/sign-in");
      return;
    }

    if (event.remainingSeats <= 0) {
      Alert.alert("Event Full", "Sorry, this event is fully booked");
      return;
    }

    setRegistering(true);

    if (!event.isFree) {
      Alert.alert(
        "Payment Required",
        `This event costs ₦${event.price.toLocaleString()}. Proceed to payment?`,
        [
          {
            text: "Cancel",
            style: "cancel",
            onPress: () => setRegistering(false),
          },
          {
            text: "Pay Now",
            onPress: () => {
              console.log("User confirmed payment for event:", event.id);
              const success = registerForEvent(event.id, user.id);
              setRegistering(false);
              if (success) {
                Alert.alert(
                  "Registration Successful! 🎉",
                  "Your ticket has been generated. You can view it in My Events.",
                  [
                    {
                      text: "View Ticket",
                      onPress: () => router.push("/my-events"),
                    },
                    { text: "OK" },
                  ],
                );
              }
            },
          },
        ],
      );
    } else {
      console.log("Registering for free event:", event.id);
      const success = registerForEvent(event.id, user.id);
      setRegistering(false);
      if (success) {
        Alert.alert(
          "Registration Successful! 🎉",
          "Your ticket has been generated. You can view it in My Events.",
          [
            {
              text: "View Ticket",
              onPress: () => router.push("/(tabs)/my-events"),
            },
            { text: "OK" },
          ],
        );
      }
    }
  };

  const handleViewTicket = () => {
    console.log("User tapped View Ticket button");
    if (registration) {
      console.log("Navigating to ticket:", registration.id);
      router.push(`/ticket/${registration.id}`);
    } else {
      console.error("No registration found for this event");
      Alert.alert("Error", "Ticket not found. Please try again.");
    }
  };

  const eventDateDisplay = event.date;
  const eventTimeDisplay = event.time;
  const eventLocationDisplay = event.location;
  const eventPriceDisplay = event.isFree
    ? "FREE"
    : `₦${event.price.toLocaleString()}`;
  const remainingSeatsDisplay = `${event.remainingSeats} of ${event.totalSeats} seats available`;
  const isLowSeats = event.remainingSeats < 20;

  return (
    <>
      <Stack.Screen
        options={{
          title: "Event Details",
          headerBackTitle: "Back",
        }}
      />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
      >
        <Image source={{ uri: event.coverImage }} style={styles.coverImage} />

        <View style={styles.detailsContainer}>
          <View style={styles.header}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{event.category}</Text>
            </View>
            {event.trending && (
              <View style={styles.trendingBadge}>
                <IconSymbol name="flame.fill" size={14} color={colors.card} />
                <Text style={styles.trendingText}>Trending</Text>
              </View>
            )}
          </View>

          <Text style={styles.title}>{event.name}</Text>

          <View style={styles.organizerRow}>
            <IconSymbol
              name="person.circle.fill"
              size={20}
              color={colors.primary}
            />
            <Text style={styles.organizerText}>by {event.organizerName}</Text>
          </View>

          <View style={styles.infoGrid}>
            <View style={styles.infoCard}>
              <IconSymbol name="calendar" size={24} color={colors.primary} />
              <Text style={styles.infoLabel}>Date</Text>
              <Text style={styles.infoValue}>{eventDateDisplay}</Text>
            </View>

            <View style={styles.infoCard}>
              <IconSymbol name="clock" size={24} color={colors.primary} />
              <Text style={styles.infoLabel}>Time</Text>
              <Text style={styles.infoValue}>{eventTimeDisplay}</Text>
            </View>

            <View style={styles.infoCard}>
              <IconSymbol
                name="location.fill"
                size={24}
                color={colors.primary}
              />
              <Text style={styles.infoLabel}>Location</Text>
              <Text style={styles.infoValue} numberOfLines={2}>
                {eventLocationDisplay}
              </Text>
            </View>

            <View style={styles.infoCard}>
              <IconSymbol name="ticket.fill" size={24} color={colors.primary} />
              <Text style={styles.infoLabel}>Price</Text>
              <Text style={styles.infoValue}>{eventPriceDisplay}</Text>
            </View>
          </View>

          <View style={[styles.seatsCard, isLowSeats && styles.seatsCardLow]}>
            <IconSymbol
              name="person.3.fill"
              size={24}
              color={isLowSeats ? colors.error : colors.success}
            />
            <Text style={[styles.seatsText, isLowSeats && styles.seatsTextLow]}>
              {remainingSeatsDisplay}
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About This Event</Text>
            <Text style={styles.description}>{event.description}</Text>
          </View>

          {event.refreshments && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Refreshments</Text>
              <View style={styles.refreshmentsCard}>
                <IconSymbol name="fork.knife" size={20} color={colors.accent} />
                <Text style={styles.refreshmentsText}>
                  {event.refreshments}
                </Text>
              </View>
            </View>
          )}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Tags</Text>
            <View style={styles.tags}>
              {event.tags.map((tag, index) => (
                <View key={index} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.actionContainer}>
            {registered ? (
              <Pressable
                style={[
                  buttonStyles.primary,
                  { backgroundColor: colors.success },
                ]}
                onPress={handleViewTicket}
              >
                <Text style={buttonStyles.text}>View My Ticket</Text>
              </Pressable>
            ) : (
              <Pressable
                style={[
                  buttonStyles.primary,
                  (registering || event.remainingSeats <= 0) &&
                    styles.buttonDisabled,
                ]}
                onPress={handleRegister}
                disabled={registering || event.remainingSeats <= 0}
              >
                <Text style={buttonStyles.text}>
                  {registering
                    ? "Processing..."
                    : event.remainingSeats <= 0
                      ? "Event Full"
                      : event.isFree
                        ? "Register Now"
                        : `Buy Ticket - ₦${event.price.toLocaleString()}`}
                </Text>
              </Pressable>
            )}
          </View>
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingBottom: 32,
  },
  coverImage: {
    width: "100%",
    height: 280,
    backgroundColor: colors.border,
  },
  detailsContainer: {
    padding: 16,
  },
  header: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  categoryBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  categoryText: {
    color: colors.card,
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  trendingBadge: {
    backgroundColor: colors.highlight,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  trendingText: {
    color: colors.card,
    fontSize: 12,
    fontWeight: "700",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 12,
    lineHeight: 36,
  },
  organizerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 24,
  },
  organizerText: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: "500",
  },
  infoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 16,
  },
  infoCard: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: colors.card,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    boxShadow: "0px 1px 4px rgba(0, 0, 0, 0.08)",
    elevation: 2,
  },
  infoLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 8,
    fontWeight: "500",
  },
  infoValue: {
    fontSize: 14,
    color: colors.text,
    fontWeight: "700",
    marginTop: 4,
    textAlign: "center",
  },
  seatsCard: {
    backgroundColor: colors.card,
    padding: 16,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 24,
    borderWidth: 2,
    borderColor: colors.success,
  },
  seatsCardLow: {
    borderColor: colors.error,
  },
  seatsText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.success,
    flex: 1,
  },
  seatsTextLow: {
    color: colors.error,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: colors.text,
    lineHeight: 24,
  },
  refreshmentsCard: {
    backgroundColor: colors.card,
    padding: 16,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  refreshmentsText: {
    fontSize: 15,
    color: colors.text,
    flex: 1,
  },
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tag: {
    backgroundColor: colors.card,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tagText: {
    fontSize: 14,
    color: colors.text,
    fontWeight: "500",
  },
  actionContainer: {
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  errorText: {
    fontSize: 18,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: 48,
  },
});
