import React from "react";
import { View, Text, StyleSheet, Image, Pressable } from "react-native";
import { Event } from "@/types";
import { colors } from "@/styles/commonStyles";
import { IconSymbol } from "./IconSymbol";
import { useRouter } from "expo-router";

interface EventCardProps {
  event: Event;
}

export default function EventCard({ event }: EventCardProps) {
  const router = useRouter();

  const handlePress = () => {
    router.push(`/event/${event.id}`);
  };

  return (
    <Pressable
      style={styles.card}
      onPress={handlePress}
      android_ripple={{ color: colors.border }}
    >
      <Image
        source={{ uri: event.coverImage }}
        style={styles.image}
        resizeMode="cover"
      />

      {event.trending && (
        <View style={styles.trendingBadge}>
          <IconSymbol name="flame.fill" size={14} color={colors.card} />
          <Text style={styles.trendingText}>Trending</Text>
        </View>
      )}

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.category}>{event.category}</Text>
          {!event.isFree && (
            <Text style={styles.price}>₦{event.price.toLocaleString()}</Text>
          )}
          {event.isFree && <Text style={styles.freeTag}>FREE</Text>}
        </View>

        <Text style={styles.title} numberOfLines={2}>
          {event.name}
        </Text>

        <View style={styles.info}>
          <View style={styles.infoRow}>
            <IconSymbol
              name="calendar"
              size={16}
              color={colors.textSecondary}
            />
            <Text style={styles.infoText}>{event.date}</Text>
          </View>
          <View style={styles.infoRow}>
            <IconSymbol name="clock" size={16} color={colors.textSecondary} />
            <Text style={styles.infoText}>{event.time}</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <View style={styles.infoRow}>
            <IconSymbol
              name="location.fill"
              size={16}
              color={colors.textSecondary}
            />
            <Text style={styles.infoText} numberOfLines={1}>
              {event.location}
            </Text>
          </View>
          <Text
            style={[
              styles.seatsText,
              event.remainingSeats < 20 && styles.seatsLow,
            ]}
          >
            {event.remainingSeats} seats left
          </Text>
        </View>

        <View style={styles.tags}>
          {event.tags.slice(0, 3).map((tag, index) => (
            <View key={index} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    marginBottom: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
  },
  image: {
    width: "100%",
    height: 160,
    backgroundColor: colors.border,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  trendingBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: colors.secondary,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    gap: 4,
  },
  trendingText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "600",
  },
  content: {
    padding: 14,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  category: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.primary,
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  price: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.secondary,
  },
  freeTag: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.success,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 10,
    lineHeight: 22,
  },
  info: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 10,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  infoText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  seatsText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.success,
  },
  seatsLow: {
    color: colors.error,
  },
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  tag: {
    backgroundColor: "#F2F2F7",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  tagText: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: "500",
  },
});
