import React from "react";
import {
  OpaqueColorValue,
  StyleProp,
  TextStyle,
  ViewStyle,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

// Mapping of common icon names to Ionicons
const MAPPING = {
  // Navigation & Home
  "house.fill": "home",
  house: "home-outline",
  "arrow.left": "arrow-back",
  "arrow.right": "arrow-forward",
  "arrow.up": "arrow-up",
  "arrow.down": "arrow-down",
  "chevron.left": "chevron-back",
  "chevron.right": "chevron-forward",
  "chevron.up": "chevron-up",
  "chevron.down": "chevron-down",
  "arrow.clockwise": "refresh",

  // Communication & Social
  "paperplane.fill": "send",
  paperplane: "send-outline",
  "envelope.fill": "mail",
  envelope: "mail-outline",
  "phone.fill": "call",
  phone: "call-outline",
  "message.fill": "chatbubble",
  message: "chatbubble-outline",
  "bell.fill": "notifications",
  bell: "notifications-outline",
  "heart.fill": "heart",
  heart: "heart-outline",

  // Actions & Controls
  plus: "add",
  minus: "remove",
  xmark: "close",
  checkmark: "checkmark",
  "checkmark.circle.fill": "checkmark-circle",
  "checkmark.circle": "checkmark-circle-outline",
  "checkmark.square.fill": "checkbox",
  "checkmark.square": "checkbox-outline",
  square: "square-outline",
  multiply: "close",
  "trash.fill": "trash",
  trash: "trash-outline",

  // Editing & Creation
  pencil: "pencil",
  "square.and.pencil": "create",
  "doc.text.fill": "document-text",
  "doc.text": "document-text-outline",
  "folder.fill": "folder",
  folder: "folder-outline",
  "doc.fill": "document",
  doc: "document-outline",

  // Media & Content
  "photo.fill": "image",
  photo: "image-outline",
  "camera.fill": "camera",
  camera: "camera-outline",
  "video.fill": "videocam",
  video: "videocam-outline",
  "music.note": "musical-note",
  "speaker.wave.2.fill": "volume-high",
  "speaker.slash.fill": "volume-mute",
  "play.fill": "play",
  "pause.fill": "pause",
  "stop.fill": "stop",

  // System & Settings
  gear: "settings",
  "gearshape.fill": "settings",
  "slider.horizontal.3": "options",
  "info.circle.fill": "information-circle",
  "info.circle": "information-circle-outline",
  "exclamationmark.triangle.fill": "warning",
  "exclamationmark.triangle": "warning-outline",
  "questionmark.circle.fill": "help-circle",
  "questionmark.circle": "help-circle-outline",

  // Shapes & Symbols
  "square.grid.3x3": "grid",
  circle: "ellipse-outline",
  "star.fill": "star",
  star: "star-outline",
  "bookmark.fill": "bookmark",
  bookmark: "bookmark-outline",

  // Technology & Code
  qrcode: "qr-code",
  wifi: "wifi",
  "lock.fill": "lock-closed",
  "lock.open.fill": "lock-open",

  // Shopping & Commerce
  "cart.fill": "cart",
  cart: "cart-outline",
  "creditcard.fill": "card",
  creditcard: "card-outline",
  "bag.fill": "bag",
  bag: "bag-outline",

  // Location & Maps
  "location.fill": "location",
  location: "location-outline",
  "map.fill": "map",
  map: "map-outline",
  "compass.drawing": "compass",

  // Time & Calendar
  "clock.fill": "time",
  clock: "time-outline",
  calendar: "calendar",
  timer: "timer",

  // User & Profile
  person: "person",
  "person.fill": "person",
  "person.2.fill": "people",
  "person.2": "people-outline",
  "person.3.fill": "people",
  "person.circle.fill": "person-circle",
  "person.circle": "person-circle-outline",
  "person.crop.circle.fill": "person-circle",
  "person.crop.circle": "person-circle-outline",
  // Additional profile/education/edit icons
  "building.2.fill": "business",
  "graduationcap.fill": "school",
  "pencil.circle.fill": "pencil",

  // Sharing & Export
  "square.and.arrow.up": "share",
  "square.and.arrow.down": "download",
  "arrow.down.circle.fill": "download",
  link: "link",

  // Search & Discovery
  magnifyingglass: "search",
  "line.3.horizontal.decrease": "filter",

  // Visibility & Display
  "eye.fill": "eye",
  "eye.slash.fill": "eye-off",
  "lightbulb.fill": "bulb",
  "moon.fill": "moon",
  "sun.max.fill": "sunny",

  // Events & Tickets
  "ticket.fill": "ticket",
  ticket: "ticket-outline",

  // Food & Dining
  "fork.knife": "restaurant",

  // Fire & Trending
  "flame.fill": "flame",
} as Record<string, React.ComponentProps<typeof Ionicons>["name"]>;

export type IconSymbolName = keyof typeof MAPPING;

/**
 * Cross-platform icon component using Ionicons for both iOS and Android
 * Ionicons provides consistent, high-quality icons across all platforms
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Ionicons
      color={color}
      size={size}
      name={MAPPING[name] || "help-circle"}
      style={style as StyleProp<TextStyle>}
    />
  );
}
