// src/api/push.ts
// "New order" alerts. Android only, not in Expo Go.
import { isRunningInExpoGo } from "expo";
import { router } from "expo-router";
import { useEffect } from "react";
import { Platform } from "react-native";
import { api } from "./client";
import { queryClient } from "./queryClient";

// Importing this in Expo Go shows warnings
const Notifications =
  Platform.OS === "android" && !isRunningInExpoGo()
    ? (require("expo-notifications") as typeof import("expo-notifications"))
    : null;

// While the app is open, show the alert too
Notifications?.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

let savedToken: string | null = null; // this phone, as the server knows it

async function saveToken(token: string) {
  await api.put("/mobile/device", { token });
  savedToken = token;
}

async function register() {
  if (!Notifications) return;
  // The channel must exist before asking permission
  await Notifications.setNotificationChannelAsync("orders", {
    name: "New orders",
    importance: Notifications.AndroidImportance.MAX,
    vibrationPattern: [0, 250, 250, 250],
  });
  const { granted } = await Notifications.requestPermissionsAsync();
  if (!granted) return;
  const { data } = await Notifications.getDevicePushTokenAsync();
  await saveToken(data);
}

// Without permission or internet, the app still works
export function useOrderAlerts(enabled: boolean) {
  useEffect(() => {
    if (!Notifications || !enabled) return;
    const refresh = () =>
      queryClient.invalidateQueries({ queryKey: ["delivery-orders"] });
    const open = () => {
      Notifications.clearLastNotificationResponse(); // open it only once
      refresh();
      router.navigate("/orders");
    };

    register().catch((e) => console.warn("Order alerts are off:", e));
    // The alert that started the app
    if (Notifications.getLastNotificationResponse()) open();

    const listeners = [
      Notifications.addNotificationReceivedListener(refresh),
      Notifications.addNotificationResponseReceivedListener(open),
      Notifications.addPushTokenListener(({ data }) => {
        saveToken(data).catch(() => {}); // saved again when the app next opens
      }),
    ];
    return () => listeners.forEach((l) => l.remove());
  }, [enabled]);
}

// Call before sign out, so the next user gets no alerts
export async function stopOrderAlerts() {
  const token = savedToken;
  if (!token) return;
  savedToken = null;
  await Promise.race([
    api.delete("/mobile/device", { data: { token } }).catch(() => {}),
    new Promise((resolve) => setTimeout(resolve, 3000)),
  ]);
}
