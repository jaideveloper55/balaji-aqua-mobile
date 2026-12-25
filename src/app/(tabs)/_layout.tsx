import { Tabs } from "expo-router";
import { usePendingDeliveries } from "../../api/orders";
import { useOrderAlerts } from "../../api/push";
import { FloatingTabBar } from "../../components/ui/FloatingTabBar";
import { House, Receipt, Truck, Users } from "../../components/ui/icons";
import { useAuth } from "../../stores/auth";

export default function TabsLayout() {
  const { data: pendingOrders } = usePendingDeliveries();
  // Orders are only ever given to delivery boys
  useOrderAlerts(useAuth((s) => s.user?.role === "DELIVERY_BOY"));

  return (
    // `tabBar` swaps the default bar for ours
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarIcon: ({ color }) => <House size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="customers"
        options={{
          title: "Customers",
          tabBarIcon: ({ color }) => <Users size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="bills"
        options={{
          title: "Bills",
          tabBarIcon: ({ color }) => <Receipt size={22} color={color} />,
        }}
      />

      <Tabs.Screen
        name="orders"
        options={{
          title: "Orders",
          tabBarBadge: pendingOrders || undefined, // no badge when all are done
          tabBarIcon: ({ color }) => <Truck size={22} color={color} />,
        }}
      />
    </Tabs>
  );
}
