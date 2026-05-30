import React from "react";
import { View, TextInput, StyleSheet, Pressable } from "react-native";
import { colors } from "@/styles/commonStyles";
import { IconSymbol } from "./IconSymbol";

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onFilterPress?: () => void;
}

export default function SearchBar({
  value,
  onChangeText,
  placeholder = "Search events...",
  onFilterPress,
}: SearchBarProps) {
  const handleClear = () => {
    onChangeText("");
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <IconSymbol
          name="magnifyingglass"
          size={20}
          color={colors.textSecondary}
        />
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textSecondary}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          keyboardType="default"
          textContentType="none"
          editable={true}
        />
        {value.length > 0 && (
          <Pressable onPress={handleClear} style={styles.clearButton}>
            <IconSymbol name="xmark" size={18} color={colors.textSecondary} />
          </Pressable>
        )}
      </View>
      {onFilterPress && (
        <Pressable
          style={styles.filterButton}
          onPress={onFilterPress}
          android_ripple={{ color: colors.border }}
        >
          <IconSymbol
            name="slider.horizontal.3"
            size={25}
            color={colors.primary}
          />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
    alignItems: "center",
  },
  searchContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F2F2F7",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: colors.text,
    minHeight: 24,
  },
  clearButton: {
    padding: 4,
  },
  filterButton: {
    backgroundColor: "#F2F2F7",
    width: 55,
    height: 65,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
});
