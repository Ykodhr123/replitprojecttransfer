import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import { useGetMatchHistory, getGetMatchHistoryQueryKey } from "@workspace/api-client-react";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";

export default function HistoryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { data: matches, isLoading } = useGetMatchHistory({
    query: { queryKey: getGetMatchHistoryQueryKey() },
  });

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const now = new Date();

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.container,
        { paddingTop: topPad + 16, paddingBottom: bottomPad + 80 },
      ]}
      data={matches ?? []}
      keyExtractor={(item) => String(item.id)}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>Past Matches</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Every conversation you've had.
          </Text>
        </View>
      }
      ListEmptyComponent={
        <View
          style={[
            styles.emptyState,
            {
              borderColor: colors.border,
              borderRadius: colors.radius * 2,
            },
          ]}
        >
          <Feather name="clock" size={40} color={colors.mutedForeground} style={{ opacity: 0.4 }} />
          <Text style={[styles.emptyTitle, { color: colors.mutedForeground }]}>
            No matches yet
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
            Spin today to meet someone new.
          </Text>
          <Pressable
            onPress={() => router.replace("/")}
            style={({ pressed }) => [
              styles.emptyButton,
              {
                backgroundColor: colors.primary,
                borderRadius: colors.radius,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Text style={[styles.emptyButtonText, { color: colors.primaryForeground }]}>
              Go Spin
            </Text>
          </Pressable>
        </View>
      }
      renderItem={({ item: match }) => {
        const expired = new Date(match.expiresAt) < now;
        return (
          <View
            style={[
              styles.matchCard,
              {
                backgroundColor: colors.card,
                borderRadius: colors.radius * 1.5,
                borderColor: colors.border,
              },
            ]}
          >
            <View style={styles.cardRow}>
              <View style={styles.cardLeft}>
                <View style={styles.cardNameRow}>
                  <Text style={[styles.matchName, { color: colors.foreground }]}>
                    {match.matchedUser.name}
                  </Text>
                  {!expired && (
                    <View style={[styles.activeBadge, { backgroundColor: colors.primary + "18" }]}>
                      <View style={[styles.dot, { backgroundColor: colors.primary }]} />
                      <Text style={[styles.badgeText, { color: colors.primary }]}>Active</Text>
                    </View>
                  )}
                </View>
                <Text style={[styles.matchDate, { color: colors.mutedForeground }]}>
                  {new Date(match.matchedAt).toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                  })}
                </Text>
                <View style={styles.interestRow}>
                  {match.sharedInterests.slice(0, 3).map((i) => (
                    <View
                      key={i.id}
                      style={[styles.chip, { backgroundColor: colors.muted, borderRadius: colors.radius * 0.75 }]}
                    >
                      <Text style={styles.chipEmoji}>{i.emoji}</Text>
                      <Text style={[styles.chipText, { color: colors.foreground }]}>{i.name}</Text>
                    </View>
                  ))}
                </View>
                <Text style={[styles.msgCount, { color: colors.mutedForeground }]}>
                  {match.messageCount} message{match.messageCount !== 1 ? "s" : ""}
                </Text>
              </View>
              {!expired && (
                <Pressable
                  onPress={() => router.push(`/chat/${match.id}`)}
                  style={({ pressed }) => [
                    styles.chatBtn,
                    {
                      borderColor: colors.border,
                      borderRadius: colors.radius,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <Feather name="message-circle" size={18} color={colors.primary} />
                </Pressable>
              )}
            </View>
          </View>
        );
      }}
      ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
    />
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  container: {
    paddingHorizontal: 20,
    gap: 0,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "700" as const,
  },
  subtitle: {
    fontSize: 15,
    marginTop: 4,
  },
  emptyState: {
    alignItems: "center",
    padding: 40,
    gap: 12,
    borderWidth: 1.5,
    borderStyle: "dashed" as const,
    marginTop: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600" as const,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: "center",
  },
  emptyButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    marginTop: 8,
  },
  emptyButtonText: {
    fontSize: 15,
    fontWeight: "600" as const,
  },
  matchCard: {
    padding: 18,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  cardRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  cardLeft: {
    flex: 1,
    gap: 6,
  },
  cardNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  matchName: {
    fontSize: 18,
    fontWeight: "700" as const,
  },
  activeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "600" as const,
  },
  matchDate: {
    fontSize: 13,
  },
  interestRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  chipEmoji: {
    fontSize: 12,
  },
  chipText: {
    fontSize: 12,
    fontWeight: "500" as const,
  },
  msgCount: {
    fontSize: 12,
  },
  chatBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
});
