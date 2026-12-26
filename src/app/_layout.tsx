import { QueryClientProvider } from "@tanstack/react-query";
import { SplashScreen, Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import "../../global.css";
import { queryClient } from "../api/queryClient";
import { useAuth } from "../stores/auth";

// Keep the splash until the login is checked
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const ready = useAuth((s) => s.ready);
  const signedIn = useAuth((s) => s.user !== null);

  useEffect(() => {
    useAuth.getState().restore();
  }, []);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        {/* signedIn decides which screens exist */}
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Protected guard={!signedIn}>
            <Stack.Screen name="login" />
          </Stack.Protected>
          <Stack.Protected guard={signedIn}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="bill/new" />
            <Stack.Screen name="bill/[customerId]" />
            {/* No swipe back: Back goes one step back in the form */}
            <Stack.Screen
              name="order/new"
              options={{ gestureEnabled: false }}
            />
            <Stack.Screen name="payment" />
            <Stack.Screen name="receipt/[billId]" />
            <Stack.Screen name="collect/[customerId]" />
            <Stack.Screen name="collection/[id]" />
          </Stack.Protected>
        </Stack>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
