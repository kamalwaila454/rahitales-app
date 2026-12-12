import { Image } from "expo-image";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

import { Avatar } from "../../components/Avatar";
import { colors, spacing } from "../../constants/theme";
import { supabase } from "../../lib/supabase";
import type { Comment, HotReview } from "../../lib/types";

type CommentRow = Comment & {
  username: string | null;
  avatar_url: string | null;
};

function param(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function stars(rating: number | null) {
  if (rating == null) return null;
  const n = Math.max(0, Math.min(5, Math.round(rating)));
  return "★".repeat(n) + "☆".repeat(5 - n);
}

export default function ReviewScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const reviewId = param(id);
  const router = useRouter();
  const { width } = useWindowDimensions();

  const [review, setReview] = useState<HotReview | null>(null);
  const [body, setBody] = useState("");
  const [comments, setComments] = useState<CommentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!reviewId) return;

    const { data, error: hotError } = await supabase
      .from("hot_reviews")
      .select("*")
      .eq("id", reviewId)
      .single();

    if (hotError || !data) {
      setError("This story could not be found.");
      setReview(null);
      setLoading(false);
      return;
    }

    setReview(data);
    setError(null);

    const [{ data: full }, { data: commentRows }] = await Promise.all([
      supabase.from("reviews").select("body").eq("id", reviewId).single(),
      supabase
        .from("comments")
        .select("*")
        .eq("review_id", reviewId)
        .order("created_at", { ascending: true }),
    ]);

    setBody(full?.body ?? data.excerpt ?? "");

    const rows = (commentRows ?? []) as Comment[];
    const userIds = [...new Set(rows.map((c) => c.user_id))];
    let profiles: Record<string, { username: string; avatar_url: string | null }> =
      {};

    if (userIds.length) {
      const { data: people } = await supabase
        .from("profiles")
        .select("id, username, avatar_url")
        .in("id", userIds);
      for (const p of people ?? []) {
        profiles[p.id] = p;
      }
    }

    setComments(
      rows.map((c) => ({
        ...c,
        username: profiles[c.user_id]?.username ?? null,
        avatar_url: profiles[c.user_id]?.avatar_url ?? null,
      })),
    );
    setLoading(false);
  }, [reviewId]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return <ActivityIndicator style={{ flex: 1 }} />;
  }

  if (!review) {
    return (
      <View style={styles.centered}>
        <Stack.Screen options={{ title: "Review" }} />
        <Text style={styles.error}>{error}</Text>
      </View>
    );
  }

  const placeLabel = [review.place_name, review.city]
    .filter(Boolean)
    .join(", ");
  const rating = stars(review.rating);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: review.title }} />

      {review.photos?.length ? (
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
        >
          {review.photos.map((uri) => (
            <Image
              key={uri}
              source={{ uri }}
              style={{ width, height: 260 }}
              contentFit="cover"
            />
          ))}
        </ScrollView>
      ) : null}

      <View style={styles.body}>
        <Pressable
          onPress={() => router.push(`/place/${review.place_id}`)}
          hitSlop={8}
        >
          <Text style={styles.place}>
            {placeLabel} · {review.country}
          </Text>
        </Pressable>

        <Text style={styles.title}>{review.title}</Text>
        {rating ? <Text style={styles.rating}>{rating}</Text> : null}

        <View style={styles.authorRow}>
          <Avatar uri={review.avatar_url} name={review.username} />
          <View>
            <Text style={styles.username}>@{review.username}</Text>
            <Text style={styles.meta}>
              {new Date(review.created_at).toLocaleDateString()} · 👁{" "}
              {review.view_count} · ♥ {review.like_count}
            </Text>
          </View>
        </View>

        {body ? <Text style={styles.story}>{body}</Text> : null}

        <Text style={styles.section}>Comments ({review.comment_count})</Text>
        {comments.length === 0 ? (
          <Text style={styles.empty}>No comments yet.</Text>
        ) : (
          comments.map((c) => (
            <View key={c.id} style={styles.comment}>
              <Avatar uri={c.avatar_url} name={c.username} size={28} />
              <View style={{ flex: 1 }}>
                <Text style={styles.commentAuthor}>
                  @{c.username ?? "traveler"}
                </Text>
                <Text style={styles.commentBody}>{c.body}</Text>
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: spacing.xl },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.md,
  },
  error: { color: colors.muted, textAlign: "center" },
  body: { padding: spacing.md, gap: spacing.sm },
  place: { color: colors.primary, fontWeight: "600", fontSize: 13 },
  title: { fontSize: 24, fontWeight: "800", color: colors.text },
  rating: { color: colors.primary, fontSize: 16, letterSpacing: 2 },
  authorRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  username: { fontWeight: "700", color: colors.text },
  meta: { color: colors.muted, fontSize: 12, marginTop: 2 },
  story: { color: colors.text, fontSize: 16, lineHeight: 24, marginTop: 4 },
  section: {
    marginTop: spacing.md,
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  empty: { color: colors.muted },
  comment: {
    flexDirection: "row",
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  commentAuthor: { fontWeight: "600", fontSize: 13, color: colors.text },
  commentBody: { color: "#444", marginTop: 2 },
});
