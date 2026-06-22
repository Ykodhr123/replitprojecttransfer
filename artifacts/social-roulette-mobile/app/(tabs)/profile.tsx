import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useState, useEffect } from "react";
import * as Haptics from "expo-haptics";
import {
  useGetMe,
  getGetMeQueryKey,
  useListInterests,
  getListInterestsQueryKey,
  useUpdateMe,
  useGetStats,
  getGetStatsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useColors } from "@/hooks/useColors";

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();

  const { data: user, isLoading: userLoading } = useGetMe({
    query: { queryKey: getGetMeQueryKey() },
  });
  const { data: interests } = useListInterests({
    query: { queryKey: getListInterestsQueryKey() },
  });
  const { data: stats } = useGetStats({
    query: { queryKey: getGetStatsQueryKey() },
  });
  const updateMe = useUpdateMe();

  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [city, setCity] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setBio(user.bio);
      setCity(user.city);
      setSelectedIds(user.interestIds);
    }
  }, [user]);

  const toggleInterest = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSave = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    updateMe.mutate(
      { data: { name, bio, city, interestIds: selectedIds } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
          setSaved(true);
          setTimeout(() => setSaved(false), 2000);
        },
      }
    );
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const categories = interests ? [...new Set(interests.map((i) => i.category))] : [];

  if (userLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <KeyboardAwareScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.container,
        { paddingTop: topPad + 16, paddingBottom: bottomPad + 80 },
      ]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      bottomOffset={80}
    >
      <Text style={[styles.title, { color: colors.foreground }]}>Your Profile</Text>
      <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
        Update your info and interests.
      </Text>

      {stats && (
        <View style={styles.statsRow}>
          <View
            style={[
              styles.statCard,
              { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
            ]}
          >
            <Feather name="users" size={20} color={colors.primary} />
            <Text style={[styles.statNum, { color: colors.foreground }]}>{stats.totalMatches}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Matches</Text>
          </View>
          <View
            style={[
              styles.statCard,
              { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
            ]}
          >
            <Feather name="message-circle" size={20} color={colors.primary} />
            <Text style={[styles.statNum, { color: colors.foreground }]}>{stats.totalMessages}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Messages</Text>
          </View>
        </View>
      )}

      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius * 2 },
        ]}
      >
        <View style={styles.field}>
          <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>NAME</Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                borderRadius: colors.radius,
                color: colors.foreground,
              },
            ]}
            value={name}
            onChangeText={setName}
            placeholder="Your name"
            placeholderTextColor={colors.mutedForeground}
          />
        </View>
        <View style={styles.field}>
          <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>CITY</Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                borderRadius: colors.radius,
                color: colors.foreground,
              },
            ]}
            value={city}
            onChangeText={setCity}
            placeholder="Your city"
            placeholderTextColor={colors.mutedForeground}
          />
        </View>
        <View style={styles.field}>
          <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>BIO</Text>
          <TextInput
            style={[
              styles.input,
              styles.textArea,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                borderRadius: colors.radius,
                color: colors.foreground,
              },
            ]}
            value={bio}
            onChangeText={setBio}
            placeholder="A sentence about yourself..."
            placeholderTextColor={colors.mutedForeground}
            multiline
            numberOfLines={3}
          />
        </View>
      </View>

      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Interests</Text>
      {categories.map((category) => (
        <View key={category} style={styles.categorySection}>
          <Text style={[styles.categoryLabel, { color: colors.mutedForeground }]}>
            {category.toUpperCase()}
          </Text>
          <View style={styles.interestGrid}>
            {interests
              ?.filter((i) => i.category === category)
              .map((interest) => {
                const selected = selectedIds.includes(interest.id);
                return (
                  <Pressable
                    key={interest.id}
                    onPress={() => toggleInterest(interest.id)}
                    style={({ pressed }) => [
                      styles.interestChip,
                      {
                        backgroundColor: selected ? colors.primary : colors.card,
                        borderColor: selected ? colors.primary : colors.border,
                        borderRadius: colors.radius * 1.5,
                        opacity: pressed ? 0.8 : 1,
                      },
                    ]}
                  >
                    <Text style={styles.chipEmoji}>{interest.emoji}</Text>
                    <Text
                      style={[
                        styles.chipText,
                        { color: selected ? colors.primaryForeground : colors.foreground },
                      ]}
                    >
                      {interest.name}
                    </Text>
                  </Pressable>
                );
              })}
          </View>
        </View>
      ))}

      <Pressable
        onPress={handleSave}
        disabled={updateMe.isPending || selectedIds.length === 0}
        style={({ pressed }) => [
          styles.saveButton,
          {
            backgroundColor:
              selectedIds.length === 0 ? colors.muted : colors.primary,
            borderRadius: colors.radius * 1.5,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        {updateMe.isPending ? (
          <ActivityIndicator color={colors.primaryForeground} />
        ) : (
          <>
            {saved && <Feather name="check" size={18} color={colors.primaryForeground} />}
            <Text
              style={[
                styles.saveButtonText,
                {
                  color:
                    selectedIds.length === 0
                      ? colors.mutedForeground
                      : colors.primaryForeground,
                },
              ]}
            >
              {saved ? "Saved!" : "Save Changes"}
            </Text>
          </>
        )}
      </Pressable>
    </KeyboardAwareScrollView>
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
    gap: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "700" as const,
  },
  subtitle: {
    fontSize: 15,
    marginTop: -8,
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    padding: 16,
    gap: 4,
    borderWidth: 1,
  },
  statNum: {
    fontSize: 28,
    fontWeight: "700" as const,
  },
  statLabel: {
    fontSize: 12,
  },
  card: {
    padding: 20,
    gap: 16,
    borderWidth: 1,
  },
  field: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 10,
    fontWeight: "700" as const,
    letterSpacing: 1.2,
  },
  input: {
    height: 48,
    paddingHorizontal: 14,
    fontSize: 15,
    borderWidth: 1,
  },
  textArea: {
    height: 90,
    paddingTop: 12,
    textAlignVertical: "top",
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700" as const,
    marginTop: 4,
  },
  categorySection: {
    gap: 8,
  },
  categoryLabel: {
    fontSize: 10,
    fontWeight: "700" as const,
    letterSpacing: 1.2,
  },
  interestGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  interestChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
  },
  chipEmoji: {
    fontSize: 14,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "500" as const,
  },
  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 56,
    marginTop: 8,
  },
  saveButtonText: {
    fontSize: 17,
    fontWeight: "700" as const,
  },
});
