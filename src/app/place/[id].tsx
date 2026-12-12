import { Stack, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { ReviewCard } from "../../components/ReviewCard";
import { colors, spacing } from "../../constants/theme";
import { supabase } from "../../lib/supabase";
import type { HotReview, Place } from "../../lib/types";

function param(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default function PlaceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const placeId = param(id);

  const [place, setPlace] = useState<Place | null>(null);
  const [reviews, setReviews] = useState<HotReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!placeId) return;

    const [{ data: placeRow, error: placeError }, { data: reviewRows }] =
      await Promise.all([
        supabase.from("places").select("*").eq("id", placeId).single(),
        supabase
          .from("hot_reviews")
          .select("*")
          .eq("place_id", placeId)
          .order("created_at", { ascending: false }),
      ]);

    if (placeError || !placeRow) {
      setError("This place could not be found.");
      setPlace(null);
    } else {
      setPlace(placeRow);
      setError(null);
    }

    setReviews(reviewRows ?? []);
    setLoading(false);
  }, [placeId]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <ActivityIndicator style={{ flex: 1 }} />;

  const title = place?.name ?? "Place";
  const subtitle = place
    ? [place.city, place.country].filter(Boolean).join(" · ")
    : error;

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title }} />
      <FlatList
        data={reviews}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.name}>{title}</Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.empty}>No stories for this place yet.</Text>
        }
        renderItem={({ item }) => <ReviewCard item={item} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xl },
  header: { marginBottom: spacing.sm },
  name: { fontSize: 24, fontWeight: "800", color: colors.text },
  subtitle: { color: colors.muted, marginTop: 4 },
  empty: { textAlign: "center", marginTop: 40, color: colors.muted },
});
