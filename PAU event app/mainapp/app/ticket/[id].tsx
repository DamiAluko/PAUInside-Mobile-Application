import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { colors, buttonStyles } from "@/styles/commonStyles";
import { useEvents } from "@/hooks/useEvents";
import { useAuth } from "@/contexts/AuthContext";
import { IconSymbol } from "@/components/IconSymbol";
import QRCode from "react-native-qrcode-svg";

export default function TicketScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const { registrations, events } = useEvents();

  console.log("Ticket screen - Looking for registration ID:", id);
  console.log("Ticket screen - Current user:", user?.id);
  console.log(
    "Ticket screen - Available registrations:",
    registrations.map((r) => ({
      id: r.id,
      userId: r.userId,
      eventId: r.eventId,
    })),
  );

  const registration = registrations.find(
    (r) => r.id === id && r.userId === user?.id,
  );
  const event = registration
    ? events.find((e) => e.id === registration.eventId)
    : null;

  console.log(
    "Ticket screen - Found registration:",
    registration ? "Yes" : "No",
  );
  console.log("Ticket screen - Found event:", event ? event.name : "No");

  if (!registration || !event) {
    return (
      <>
        <Stack.Screen
          options={{
            title: "My Ticket",
            headerBackTitle: "Back",
          }}
        />
        <View style={styles.container}>
          <View style={styles.errorContainer}>
            <IconSymbol
              name="exclamationmark.triangle.fill"
              size={64}
              color={colors.error}
            />
            <Text style={styles.errorTitle}>Ticket Not Found</Text>
            <Text style={styles.errorText}>
              We couldn't find this ticket. It may have been cancelled or
              doesn't exist.
            </Text>
            <Pressable
              style={[buttonStyles.primary, { marginTop: 24 }]}
              onPress={() => router.push("/(tabs)/my-events")}
            >
              <Text style={buttonStyles.text}>Go to My Events</Text>
            </Pressable>
          </View>
        </View>
      </>
    );
  }

  const handleDownload = () => {
    // console.log('User tapped Download Ticket button');
    Alert.alert("Download", "Coming soon!");
  };

  const handleShare = () => {
    // console.log('User tapped Share Ticket button');
    Alert.alert("Share", "Coming soon!");
  };

  const eventDateDisplay = event.date;
  const eventTimeDisplay = event.time;
  const eventLocationDisplay = event.location;
  const userName = user?.name || "Student";
  const userSchoolId = user?.schoolId || "";
  const registrationId = registration.id;
  const qrCodeValue = registration.qrCode;
  const eventPrice = event.price;
  const isPaidEvent = !event.isFree;

  return (
    <>
      <Stack.Screen
        options={{
          title: "My Ticket",
          headerBackTitle: "Back",
        }}
      />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
      >
        <View style={styles.ticketCard}>
          <View style={styles.ticketHeader}>
            <IconSymbol name="ticket.fill" size={32} color={colors.primary} />
            <Text style={styles.ticketTitle}>Event Ticket</Text>
          </View>

          <View style={styles.qrContainer}>
            <View style={styles.qrWrapper}>
              <QRCode
                value={qrCodeValue}
                size={200}
                backgroundColor={colors.card}
                color={colors.text}
              />
            </View>
            <Text style={styles.qrLabel}>Scan this code at the venue</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.detailsSection}>
            <Text style={styles.eventName}>{event.name}</Text>

            <View style={styles.detailRow}>
              <IconSymbol
                name="calendar"
                size={20}
                color={colors.textSecondary}
              />
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Date & Time</Text>
                <Text style={styles.detailValue}>{eventDateDisplay}</Text>
                <Text style={styles.detailValue}>{eventTimeDisplay}</Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <IconSymbol
                name="location.fill"
                size={20}
                color={colors.textSecondary}
              />
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Location</Text>
                <Text style={styles.detailValue}>{eventLocationDisplay}</Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <IconSymbol
                name="person.circle.fill"
                size={20}
                color={colors.textSecondary}
              />
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Attendee</Text>
                <Text style={styles.detailValue}>{userName}</Text>
                <Text style={styles.detailSubvalue}>{userSchoolId}</Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <IconSymbol
                name="doc.text.fill"
                size={20}
                color={colors.textSecondary}
              />
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Ticket ID</Text>
                <Text style={styles.detailValue}>{registrationId}</Text>
              </View>
            </View>

            {isPaidEvent && (
              <View style={styles.detailRow}>
                <IconSymbol
                  name="creditcard.fill"
                  size={20}
                  color={colors.textSecondary}
                />
                <View style={styles.detailContent}>
                  <Text style={styles.detailLabel}>Amount Paid</Text>
                  <Text style={styles.detailValue}>
                    ₦{eventPrice.toLocaleString()}
                  </Text>
                </View>
              </View>
            )}
          </View>

          <View style={styles.statusBadge}>
            <IconSymbol
              name="checkmark.circle.fill"
              size={20}
              color={colors.success}
            />
            <Text style={styles.statusText}>Confirmed</Text>
          </View>
        </View>

        <View style={styles.actionsContainer}>
          <Pressable
            style={[buttonStyles.primary, styles.actionButton]}
            onPress={handleDownload}
          >
            <IconSymbol
              name="arrow.down.circle.fill"
              size={20}
              color={colors.card}
            />
            <Text style={buttonStyles.text}>Download Ticket</Text>
          </Pressable>

          <Pressable
            style={[buttonStyles.outline, styles.actionButton]}
            onPress={handleShare}
          >
            <IconSymbol
              name="square.and.arrow.up"
              size={20}
              color={colors.primary}
            />
            <Text style={buttonStyles.textOutline}>Share Ticket</Text>
          </Pressable>
        </View>

        <View style={styles.noticeCard}>
          <IconSymbol name="info.circle.fill" size={24} color={colors.accent} />
          <View style={styles.noticeContent}>
            <Text style={styles.noticeTitle}>Important</Text>
            <Text style={styles.noticeText}>
              - Present this QR code at the venue entrance{"\n"}- Arrive 15
              minutes before the event starts{"\n"}- Keep your student ID with
              you{"\n"}- Screenshot this ticket for offline access
            </Text>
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
    padding: 16,
    paddingBottom: 32,
  },
  ticketCard: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
    boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.15)",
    elevation: 5,
  },
  ticketHeader: {
    alignItems: "center",
    marginBottom: 24,
  },
  ticketTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
    marginTop: 12,
  },
  qrContainer: {
    alignItems: "center",
    marginBottom: 24,
  },
  qrWrapper: {
    padding: 20,
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.border,
  },
  qrLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 16,
    fontWeight: "500",
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 24,
  },
  detailsSection: {
    gap: 20,
  },
  eventName: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 8,
  },
  detailRow: {
    flexDirection: "row",
    gap: 12,
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: "500",
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    color: colors.text,
    fontWeight: "600",
  },
  detailSubvalue: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.background,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 24,
    marginTop: 24,
  },
  statusText: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.success,
  },
  actionsContainer: {
    gap: 12,
    marginBottom: 16,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  noticeCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    gap: 12,
    borderLeftWidth: 4,
    borderLeftColor: colors.accent,
  },
  noticeContent: {
    flex: 1,
  },
  noticeTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 8,
  },
  noticeText: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
    marginTop: 24,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 24,
  },
});
