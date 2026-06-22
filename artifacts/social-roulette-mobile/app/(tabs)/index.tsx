import {
  ActivityIndicator,
  Animated,
  Easing,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRef, useState, useEffect } from "react";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import {
  useGetMe,
  getGetMeQueryKey,
  useGetTodayMatch,
  getGetTodayMatchQueryKey,
  useSpinMatch,
  useGetMatchHistory,
  getGetMatchHistoryQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";

const DAILY_SPIN_LIMIT = 4;

export default function SpinScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const spinAnim = useRef(new Animated.Value(0)).current;
  const [spinning, setSpinning] = useState(false);

  const { data: user, isLoading: userLoading, error: userError } = useGetMe({
    query: { queryKey: getGetMeQueryKey(), retry: false },
  });

  const { data: match, isLoading: matchLoading } = useGetTodayMatch({
    query: { queryKey: getGetTodayMatchQueryKey(), enabled: !!user, retry: false },
  });

  const { data: history } = useGetMatchHistory({
    query: { queryKey: getGetMatchHistoryQueryKey(), enabled: !!user },
  });

  const spinMatch = useSpinMatch({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetTodayMatchQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetMatchHistoryQueryKey() });
      },
    },
  });

  useEffect(() => {
    spinMatch.reset();
  }, []);

  useEffect(() => {
    if (userError && (userError as { status?: number })?.status === 404) {
      router.replace("/setup");
    }
  }, [userError]);

  const handleSpin = async () => {
    if (spinning || spinMatch.isPending) return;
    setSpinning(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    spinAnim.setValue(0);
    Animated.timing(spinAnim, {
      toValue: 1,
      duration: 700,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      setSpinning(false);
      spinMatch.mutate();
    });
  };

  const cardRotate = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "720deg"],
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const spinsToday =
    history?.filter((m) => new Date(m.matchedAt) >= today).length ?? (match ? 1 : 0);
  const spinsLeft = Math.max(0, DAILY_SPIN_LIMIT - spinsToday);
  const limitReached =
    spinMatch.isError && (spinMatch.error as { status?: number })?.status === 409;
  const noMorePeople =
    spinMatch.isError && (spinMatch.error as { status?: number })?.status === 404;

  const isLoading = userLoading || matchLoading;
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.container,
        { paddingTop: topPad + 24, paddingBottom: bottomPad + 80 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Animated.View
          style={[
            styles.card,
            {
              backgroundColor: colors.primary,
              borderRadius: colors.radius * 2,
              transform: [{ rotate: cardRotate }],
            },
          ]}
        >
          <Feather name="zap" size={48} color={colors.primaryForeground} />
        </Animated.View>

        <Text style={[styles.headline, { color: colors.foreground }]}>Daily Spins</Text>
        <Text style={[styles.subline, { color: colors.mutedForeground }]}>
          Up to {DAILY_SPIN_LIMIT} matches a day with people who share your interests.
        </Text>
      </View>

      <View style={styles.dotsRow}>
        {Array.from({ length: DAILY_SPIN_LIMIT }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              { backgroundColor: i < spinsToday ? colors.primary : colors.border },
            ]}
          />
        ))}
        <Text style={[styles.dotsLabel, { color: colors.mutedForeground }]}>
          {spinsLeft > 0 ? `${spinsLeft} left` : "All used"}
        </Text>
      </View>

      {spinsLeft > 0 && (
        <Pressable
          onPress={handleSpin}
          disabled={spinning || spinMatch.isPending}
          style={({ pressed }) => [
            styles.spinButton,
            {
              backgroundColor: colors.primary,
              borderRadius: colors.radius * 2,
              opacity: pressed || spinning ? 0.85 : 1,
              transform: [{ scale: pressed ? 0.97 : 1 }],
            },
          ]}
        >
          {spinMatch.isPending || spinning ? (
            <ActivityIndicator color={colors.primaryForeground} />
          ) : (
            <>
              <Feather name="shuffle" size={20} color={colors.primaryForeground} />
              <Text style={[styles.spinButtonText, { color: colors.primaryForeground }]}>
                Spin the Wheel
              </Text>
            </>
          )}
        </Pressable>
      )}

      {limitReached && (
        <Text style={[styles.limitText, { color: colors.mutedForeground }]}>
          You've used all {DAILY_SPIN_LIMIT} spins for today. Come back tomorrow!
        </Text>
      )}

      {noMorePeople && (
        <Text style={[styles.limitText, { color: colors.mutedForeground }]}>
          No new people to match with right now — try adding more interests, or check back later!
        </Text>
      )}

      {match && (
        <View style={styles.matchSection}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
            LATEST MATCH
          </Text>

          <View
            style={[
              styles.matchCard,
              {
                backgroundColor: colors.card,
                borderRadius: colors.radius * 2,
                borderColor: colors.border,
              },
            ]}
          >
            <View style={styles.matchCardHeader}>
              <View>
                <Text style={[styles.matchName, { color: colors.foreground }]}>
                  {match.matchedUser.name}
                </Text>
                <Text style={[styles.matchCity, { color: colors.mutedForeground }]}>
                  {match.matchedUser.city}
                </Text>
              </View>
              <View style={[styles.activeBadge, { backgroundColor: colors.primary + "20" }]}>
                <View style={[styles.activeDot, { backgroundColor: colors.primary }]} />
                <Text style={[styles.activeBadgeText, { color: colors.primary }]}>Active</Text>
              </View>
            </View>

            {match.matchedUser.bio ? (
              <Text
                style={[styles.matchBio, { color: colors.foreground, borderLeftColor: colors.border }]}
              >
                "{match.matchedUser.bio}"
              </Text>
            ) : null}

            <View style={styles.interestRow}>
              {match.sharedInterests.map((interest) => (
                <View
                  key={interest.id}
                  style={[styles.interestChip, { backgroundColor: colors.muted, borderRadius: colors.radius }]}
                >
                  <Text style={styles.interestEmoji}>{interest.emoji}</Text>
                  <Text style={[styles.interestName, { color: colors.foreground }]}>
                    {interest.name}
                  </Text>
                </View>
              ))}
            </View>

            <Pressable
              onPress={() => router.push(`/chat/${match.id}`)}
              style={({ pressed }) => [
                styles.chatButton,
                {
                  backgroundColor: colors.primary,
                  borderRadius: colors.radius,
                  opacity: pressed ? 0.85 : 1,
                  transform: [{ scale: pressed ? 0.98 : 1 }],
                },
              ]}
            >
              <Feather name="message-circle" size={18} color={colors.primaryForeground} />
              <Text style={[styles.chatButtonText, { color: colors.primaryForeground }]}>
                Open Chat
              </Text>
            </Pressable>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
  container: { alignItems: "center", paddingHorizontal: 24, gap: 20 },
  header: { width: "100%", alignItems: "center", gap: 16 },
  card: {
    width: 100,
    height: 140,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  headline: { fontSize: 30, fontWeight: "700" as const, textAlign: "center" },
  subline: { fontSize: 15, textAlign: "center", lineHeight: 22, paddingHorizontal: 8 },
  dotsRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  dotsLabel: { fontSize: 13, marginLeft: 4 },
  spinButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    width: "100%",
    height: 64,
    shadowColor: "#C4391B",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  spinButtonText: { fontSize: 18, fontWeight: "700" as const },
  limitText: { fontSize: 14, textAlign: "center" },
  matchSection: { width: "100%", gap: 10 },
  sectionLabel: { fontSize: 11, fontWeight: "700" as const, letterSpacing: 1.5 },
  matchCard: {
    width: "100%",
    padding: 20,
    gap: 14,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  matchCardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  matchName: { fontSize: 24, fontWeight: "700" as const },
  matchCity: { fontSize: 14, marginTop: 2 },
  activeBadge: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  activeDot: { width: 6, height: 6, borderRadius: 3 },
  activeBadgeText: { fontSize: 12, fontWeight: "600" as const },
  matchBio: { fontSize: 14, fontStyle: "italic", lineHeight: 20, borderLeftWidth: 3, paddingLeft: 12, paddingVertical: 4 },
  interestRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  interestChip: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 6 },
  interestEmoji: { fontSize: 14 },
  interestName: { fontSize: 13, fontWeight: "500" as const },
  chatButton: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, height: 52, marginTop: 4 },
  chatButtonText: { fontSize: 16, fontWeight: "600" as const },
});
