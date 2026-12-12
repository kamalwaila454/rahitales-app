import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Pressable,
    RefreshControl,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ReviewCard } from "../../components/ReviewCard";
import { colors, radius, spacing } from "../../constants/theme";
import { supabase } from "../../lib/supabase";
import type { HotReview } from "../../lib/types";

const PAGE = 10;

export default function HotPlaces() {
  const router = useRouter();
  const [items, setItems] = useState<HotReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [done, setDone] = useState(false);

  const load = useCallback(
    async (reset = false) => {
      const from = reset ? 0 : items.length;
      const { data, error } = await supabase
        .from("hot_reviews")
        .select("*")
        .order("hot_score", { ascending: false })
        .range(from, from + PAGE - 1);

      if (!error && data) {
        setItems(reset ? data : [...items, ...data]);
        setDone(data.length < PAGE);
      }
      setLoading(false);
      setRefreshing(false);
    },
    [items],
  );

  useEffect(() => {
    load(true);
  }, []);

  if (loading) return <ActivityIndicator style={{ flex: 1 }} />;

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.brand}>Rahitales</Text>
        <Text style={styles.tagline}>Stories from the road</Text>
      </View>

      <FlatList
        data={items}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ padding: 16, gap: 16 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              load(true);
            }}
          />
        }
        onEndReached={() => {
          if (!done) load();
        }}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={
          <Text style={styles.empty}>
            No places yet. Be the first to share one!
          </Text>
        }
        renderItem={({ item }) => <ReviewCard item={item} />}
      />

      <View style={styles.cta}>
        <Pressable style={styles.button} onPress={() => router.push("/signup")}>
          <Text style={styles.buttonText}>Sign up to share your own</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.md, paddingTop: spacing.sm },
  brand: { fontSize: 28, fontWeight: "800" },
  tagline: { color: colors.muted, marginTop: 2 },
  empty: { textAlign: "center", marginTop: 40, color: colors.muted },
  cta: { padding: spacing.md, borderTopWidth: 1, borderColor: colors.border },
  button: {
    backgroundColor: colors.primary,
    padding: 14,
    borderRadius: radius.md,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "700" },
});
