import { Stack, Redirect } from "expo-router";
import { useAuth } from "@clerk/expo";
import { useColors } from "@/hooks/useColors";

export default function AuthLayout() {
  const { isSignedIn, isLoaded } = useAuth();
  const colors = useColors();

  if (!isLoaded) return null;
  if (isSignedIn) return <Redirect href="/(tabs)" />;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    />
  );
}
