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
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";

export default function SpinScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const spinAnim = useRef(new Animated.Value(0)).current;
  const [spinning, setSpinning] = useState(false);
  const [revealed, setRevealed] = useState(false);

  const { data: user, isLoading: userLoading, error: userError } = useGetMe({
    query: { queryKey: getGetMeQueryKey(), retry: false },
  });

  const { data: match, isLoading: matchLoading } = useGetTodayMatch({
    query: { queryKey: getGetTodayMatchQueryKey(), enabled: !!user, retry: false },
  });

  const spinMatch = useSpinMatch({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetTodayMatchQueryKey() });
        setTimeout(() => setRevealed(true), 200);
      },
    },
  });

  useEffect(() => {
    if (match) setRevealed(true);
  }, [match]);

  useEffect(() => {
    if (userError && (userError as { status?: number })?.status === 404) {
      router.replace("/setup");
    }
  }, [userError]);

  const handleSpin = async () => {
    if (spinning || spinMatch.isPending) return;
    setSpinning(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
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
      {!match ? (
        <View style={styles.spinSection}>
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

          <Text style={[styles.headline, { color: colors.foreground }]}>Your Daily Spin</Text>
          <Text style={[styles.subline, { color: colors.mutedForeground }]}>
            Find one person nearby who shares an interest. You have 24 hours to chat.
          </Text>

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

          {spinMatch.isError && (
            <Text style={[styles.errorText, { color: colors.destructive }]}>
              {(spinMatch.error as { status?: number })?.status === 409
                ? "You've already spun today. Come back tomorrow!"
                : "Something went wrong. Try again."}
            </Text>
          )}
        </View>
      ) : (
        <View style={revealed ? styles.matchSection : styles.matchSectionHidden}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
            TODAY'S MATCH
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
              <View
                style={[
                  styles.activeBadge,
                  { backgroundColor: colors.primary + "20" },
                ]}
              >
                <View
                  style={[styles.activeDot, { backgroundColor: colors.primary }]}
                />
                <Text style={[styles.activeBadgeText, { color: colors.primary }]}>Active</Text>
              </View>
            </View>

            {match.matchedUser.bio ? (
              <Text style={[styles.matchBio, { color: colors.foreground, borderLeftColor: colors.border }]}>
                "{match.matchedUser.bio}"
              </Text>
            ) : null}

            <View style={styles.interestSection}>
              <Text style={[styles.interestLabel, { color: colors.mutedForeground }]}>
                SHARED INTERESTS
              </Text>
              <View style={styles.interestRow}>
                {match.sharedInterests.map((interest) => (
                  <View
                    key={interest.id}
                    style={[
                      styles.interestChip,
                      { backgroundColor: colors.muted, borderRadius: colors.radius },
                    ]}
                  >
                    <Text style={styles.interestEmoji}>{interest.emoji}</Text>
                    <Text style={[styles.interestName, { color: colors.foreground }]}>
                      {interest.name}
                    </Text>
                  </View>
                ))}
              </View>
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
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  container: {
    alignItems: "center",
    paddingHorizontal: 24,
  },
  spinSection: {
    width: "100%",
    alignItems: "center",
    gap: 20,
  },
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
  headline: {
    fontSize: 32,
    fontWeight: "700" as const,
    textAlign: "center",
    marginTop: 8,
  },
  subline: {
    fontSize: 16,
    textAlign: "center",
    lineHeight: 24,
    paddingHorizontal: 12,
  },
  spinButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    width: "100%",
    height: 64,
    marginTop: 8,
    shadowColor: "#C4391B",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  spinButtonText: {
    fontSize: 18,
    fontWeight: "700" as const,
  },
  errorText: {
    fontSize: 14,
    textAlign: "center",
  },
  matchSection: {
    width: "100%",
    gap: 12,
    opacity: 1,
  },
  matchSectionHidden: {
    width: "100%",
    gap: 12,
    opacity: 0,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700" as const,
    letterSpacing: 1.5,
  },
  matchCard: {
    width: "100%",
    padding: 24,
    gap: 16,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  matchCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  matchName: {
    fontSize: 26,
    fontWeight: "700" as const,
  },
  matchCity: {
    fontSize: 14,
    marginTop: 2,
  },
  activeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  activeBadgeText: {
    fontSize: 12,
    fontWeight: "600" as const,
  },
  matchBio: {
    fontSize: 15,
    fontStyle: "italic",
    lineHeight: 22,
    borderLeftWidth: 3,
    paddingLeft: 12,
    paddingVertical: 4,
  },
  interestSection: {
    gap: 8,
  },
  interestLabel: {
    fontSize: 10,
    fontWeight: "700" as const,
    letterSpacing: 1.2,
  },
  interestRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  interestChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  interestEmoji: {
    fontSize: 14,
  },
  interestName: {
    fontSize: 13,
    fontWeight: "500" as const,
  },
  chatButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 52,
    marginTop: 4,
  },
  chatButtonText: {
    fontSize: 16,
    fontWeight: "600" as const,
  },
});
