import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useState } from "react";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import {
  useSetupProfile,
  useListInterests,
  getListInterestsQueryKey,
  getGetMeQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";

export default function SetupScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();

  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [bio, setBio] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data: interests, isLoading: interestsLoading } = useListInterests({
    query: { queryKey: getListInterestsQueryKey() },
  });

  const setupProfile = useSetupProfile({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        router.replace("/");
      },
    },
  });

  const toggleInterest = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 2) newErrors.name = "Name is required";
    if (!city.trim() || city.trim().length < 2) newErrors.city = "City is required";
    if (selectedIds.length === 0) newErrors.interests = "Pick at least one interest";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setupProfile.mutate({
      data: {
        name: name.trim(),
        city: city.trim(),
        bio: bio.trim(),
        interestIds: selectedIds,
        latitude: 0,
        longitude: 0,
      },
    });
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const categories = interests ? [...new Set(interests.map((i) => i.category))] : [];

  return (
    <KeyboardAwareScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.container,
        { paddingTop: topPad + 24, paddingBottom: bottomPad + 32 },
      ]}
      keyboardShouldPersistTaps="handled"
      bottomOffset={80}
    >
      <Text style={[styles.headline, { color: colors.foreground }]}>
        Welcome to Social Roulette
      </Text>
      <Text style={[styles.subline, { color: colors.mutedForeground }]}>
        Set up your profile to start finding interesting people nearby.
      </Text>

      <View
        style={[
          styles.formCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            borderRadius: colors.radius * 2,
          },
        ]}
      >
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>FIRST NAME</Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.background,
                borderColor: errors.name ? colors.destructive : colors.border,
                borderRadius: colors.radius,
                color: colors.foreground,
              },
            ]}
            value={name}
            onChangeText={(t) => { setName(t); setErrors((e) => ({ ...e, name: "" })); }}
            placeholder="Jane"
            placeholderTextColor={colors.mutedForeground}
            autoCapitalize="words"
          />
          {errors.name ? <Text style={[styles.errorMsg, { color: colors.destructive }]}>{errors.name}</Text> : null}
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>CITY</Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.background,
                borderColor: errors.city ? colors.destructive : colors.border,
                borderRadius: colors.radius,
                color: colors.foreground,
              },
            ]}
            value={city}
            onChangeText={(t) => { setCity(t); setErrors((e) => ({ ...e, city: "" })); }}
            placeholder="San Francisco"
            placeholderTextColor={colors.mutedForeground}
            autoCapitalize="words"
          />
          {errors.city ? <Text style={[styles.errorMsg, { color: colors.destructive }]}>{errors.city}</Text> : null}
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>SHORT BIO</Text>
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
            placeholder="What are you up to lately?"
            placeholderTextColor={colors.mutedForeground}
            multiline
            numberOfLines={3}
          />
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>What do you like?</Text>
        <Text style={[styles.sectionSubtitle, { color: colors.mutedForeground }]}>
          Pick a few things to help us match you.
        </Text>
        {errors.interests ? (
          <Text style={[styles.errorMsg, { color: colors.destructive }]}>{errors.interests}</Text>
        ) : null}
      </View>

      {interestsLoading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 20 }} />
      ) : (
        categories.map((category) => (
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
                          transform: [{ scale: pressed ? 0.97 : 1 }],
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
        ))
      )}

      <Pressable
        onPress={handleSubmit}
        disabled={setupProfile.isPending}
        style={({ pressed }) => [
          styles.submitButton,
          {
            backgroundColor: colors.primary,
            borderRadius: colors.radius * 1.5,
            opacity: pressed || setupProfile.isPending ? 0.85 : 1,
          },
        ]}
      >
        {setupProfile.isPending ? (
          <ActivityIndicator color={colors.primaryForeground} />
        ) : (
          <Text style={[styles.submitText, { color: colors.primaryForeground }]}>
            Complete Setup
          </Text>
        )}
      </Pressable>
    </KeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    gap: 20,
  },
  headline: {
    fontSize: 28,
    fontWeight: "700" as const,
    lineHeight: 34,
  },
  subline: {
    fontSize: 16,
    lineHeight: 24,
    marginTop: -8,
  },
  formCard: {
    padding: 20,
    gap: 16,
    borderWidth: 1,
  },
  field: {
    gap: 6,
  },
  label: {
    fontSize: 10,
    fontWeight: "700" as const,
    letterSpacing: 1.2,
  },
  input: {
    height: 48,
    paddingHorizontal: 14,
    fontSize: 16,
    borderWidth: 1,
  },
  textArea: {
    height: 90,
    paddingTop: 12,
    textAlignVertical: "top",
  },
  errorMsg: {
    fontSize: 12,
    marginTop: -2,
  },
  sectionHeader: {
    gap: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700" as const,
  },
  sectionSubtitle: {
    fontSize: 14,
  },
  categorySection: {
    gap: 8,
    marginTop: -4,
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
    paddingVertical: 9,
    borderWidth: 1,
  },
  chipEmoji: {
    fontSize: 14,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "500" as const,
  },
  submitButton: {
    height: 58,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  submitText: {
    fontSize: 17,
    fontWeight: "700" as const,
  },
});
