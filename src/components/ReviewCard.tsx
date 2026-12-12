import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, radius, spacing } from "../constants/theme";
import type { HotReview } from "../lib/types";

export function ReviewCard({ item }: { item: HotReview }) {
  const router = useRouter();
  const place = [item.place_name, item.city].filter(Boolean).join(", ");

  return (
    <Pressable
      style={styles.card}
      onPress={() => router.push(`/review/${item.id}`)}
    >
      {item.photos?.[0] ? (
        <Image
          source={{ uri: item.photos[0] }}
          style={styles.photo}
          contentFit="cover"
        />
      ) : null}
      <View style={styles.body}>
        <Text style={styles.place}>
          {place} · {item.country}
        </Text>
        <Text style={styles.title}>{item.title}</Text>
        {item.excerpt ? (
          <Text numberOfLines={2} style={styles.excerpt}>
            {item.excerpt}
          </Text>
        ) : null}
        <Text style={styles.stats}>
          👁 {item.view_count} ♥ {item.like_count} 💬 {item.comment_count}
          {"   "}· by @{item.username}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
  },
  photo: { width: "100%", height: 200 },
  body: { padding: 12, gap: 4 },
  place: { color: colors.primary, fontWeight: "600", fontSize: 12 },
  title: { fontSize: 18, fontWeight: "700", color: colors.text },
  excerpt: { color: "#444" },
  stats: { color: colors.muted, marginTop: spacing.xs, fontSize: 12 },
});
