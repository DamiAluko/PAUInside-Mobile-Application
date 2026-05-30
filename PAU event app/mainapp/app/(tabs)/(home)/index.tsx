import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
  Pressable,
  Alert,
} from "react-native";
import { Stack, useRouter } from "expo-router";
import { colors, commonStyles } from "@/styles/commonStyles";
import { useAuth } from "@/contexts/AuthContext";
import { useEvents } from "@/hooks/useEvents";
import EventCard from "@/components/EventCard";
import SearchBar from "@/components/SearchBar";
import { IconSymbol } from "@/components/IconSymbol";
import { EventCategory } from "@/types";

export default function HomeScreen() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const { events, loading: eventsLoading, error } = useEvents();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    EventCategory | "All"
  >("All");

  const categories: (EventCategory | "All")[] = [
    "All",
    "Academic",
    "Cultural",
    "Entertainment",
    "Sports",
    "Tech",
    "Party",
    "Workshop",
  ];

  const filteredEvents = useMemo(() => {
    let filtered = events;

    // Filter by search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(
        (event) =>
          event.name.toLowerCase().includes(query) ||
          event.description.toLowerCase().includes(query) ||
          event.location.toLowerCase().includes(query) ||
          event.organizerName.toLowerCase().includes(query) ||
          event.tags.some((tag) => tag.toLowerCase().includes(query)),
      );
    }

    // Filter by category
    if (selectedCategory !== "All") {
      filtered = filtered.filter(
        (event) => event.category === selectedCategory,
      );
    }

    return filtered;
  }, [events, searchQuery, selectedCategory]);

  const trendingEvents = useMemo(
    () => filteredEvents.filter((event) => event.trending),
    [filteredEvents],
  );

  const upcomingEvents = useMemo(
    () => filteredEvents.filter((event) => !event.trending),
    [filteredEvents],
  );

  // When searching or filtering by category, show all results (trending + upcoming)
  const allFilteredResults = useMemo(() => filteredEvents, [filteredEvents]);

  const isSearching = searchQuery.trim() !== "" || selectedCategory !== "All";

  const handleFilterPress = () => {
    console.log("User tapped filter button");
    Alert.alert("Filters", "Advanced filters coming soon!");
  };

  const handleNotificationPress = () => {
    console.log("User tapped notification icon");
    router.push("/notifications");
  };

  const renderHeaderRight = () => (
    <Pressable onPress={handleNotificationPress} style={styles.headerButton}>
      <IconSymbol name="bell.fill" color={colors.primary} size={24} />
      {/* Notification badge */}
      <View style={styles.notificationBadge}>
        <Text style={styles.notificationBadgeText}>2</Text>
      </View>
    </Pressable>
  );

  return (
    <>
      {Platform.OS === "ios" && (
        <Stack.Screen
          options={{
            title: "Pau Inside",
            headerRight: renderHeaderRight,
          }}
        />
      )}
      <View style={[commonStyles.container]}>
        {Platform.OS !== "ios" && (
          <View style={styles.androidHeader}>
            <View>
              <Text style={styles.androidHeaderTitle}>Pau Inside</Text>
            </View>
            <Pressable
              onPress={handleNotificationPress}
              style={styles.headerButton}
            >
              <IconSymbol name="bell.fill" color={colors.primary} size={24} />
              {/* Notification badge */}
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationBadgeText}>2</Text>
              </View>
            </Pressable>
          </View>
        )}

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.content,
            Platform.OS !== "ios" && styles.contentWithTabBar,
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* Welcome Section */}
          <View style={styles.welcomeSection}>
            <Text style={styles.welcomeText}>Welcome back,</Text>
            <Text style={styles.userName}>
              {loading ? " " : user?.name || "Student"}!
            </Text>
          </View>

          {/* Search Bar */}
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            onFilterPress={handleFilterPress}
          />

          {/* Category Filter */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categoriesContainer}
            contentContainerStyle={styles.categoriesContent}
          >
            {categories.map((category) => (
              <Pressable
                key={category}
                style={[
                  styles.categoryChip,
                  selectedCategory === category && styles.categoryChipActive,
                ]}
                onPress={() => setSelectedCategory(category)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    selectedCategory === category && styles.categoryTextActive,
                  ]}
                >
                  {category}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {/* Trending Events - Only show when not searching */}
          {!isSearching && trendingEvents.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                {/* <IconSymbol
                  name="flame.fill"
                  size={24}
                  color={colors.highlight}
                /> */}
                <Text style={styles.sectionTitle}>Trending Events</Text>
              </View>
              {trendingEvents.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </View>
          )}

          {/* Upcoming Events / Search Results */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {isSearching ? "Search Results" : "Upcoming Events"}
            </Text>
            {isSearching ? (
              // Show all results when searching
              allFilteredResults.length === 0 ? (
                <View style={styles.emptyState}>
                  <IconSymbol
                    name="calendar"
                    size={48}
                    color={colors.textSecondary}
                  />
                  <Text style={styles.emptyText}>No events found</Text>
                  <Text style={styles.emptySubtext}>
                    Try adjusting your search or filters
                  </Text>
                </View>
              ) : (
                allFilteredResults.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))
              )
            ) : // Show only non-trending when not searching
            upcomingEvents.length === 0 ? (
              <View style={styles.emptyState}>
                <IconSymbol
                  name="calendar"
                  size={48}
                  color={colors.textSecondary}
                />
                <Text style={styles.emptyText}>No events found</Text>
                <Text style={styles.emptySubtext}>
                  Try adjusting your search or filters
                </Text>
              </View>
            ) : (
              upcomingEvents.map((event) => (
                <EventCard key={event.id} event={event} />
              ))
            )}
          </View>
        </ScrollView>
      </View>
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
  androidHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 12,
    backgroundColor: colors.background,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
  },
  androidHeaderTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.text,
  },
  welcomeSection: {
    marginBottom: 24,
  },
  welcomeText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  userName: {
    fontSize: 26,
    fontWeight: "700",
    color: colors.text,
  },
  categoriesContainer: {
    marginBottom: 20,
  },
  categoriesContent: {
    gap: 6,
    paddingRight: 16,
  },
  categoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    backgroundColor: "#F2F2F7",
    borderWidth: 0,
  },
  categoryChipActive: {
    backgroundColor: colors.primary,
  },
  categoryText: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.textSecondary,
  },
  categoryTextActive: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 12,
  },
  headerButton: {
    padding: 8,
    position: "relative",
  },
  notificationBadge: {
    position: "absolute",
    top: 6,
    right: 6,
    backgroundColor: colors.error,
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  notificationBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.text,
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 8,
  },
});
