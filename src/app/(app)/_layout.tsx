import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider } from "../../lib/auth";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(app)" />
          <Stack.Screen
            name="review/[id]"
            options={{ headerShown: true, title: "Review" }}
          />
          <Stack.Screen
            name="place/[id]"
            options={{ headerShown: true, title: "Place" }}
          />
        </Stack>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
