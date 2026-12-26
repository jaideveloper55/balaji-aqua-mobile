import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { type Tabs, useRouter } from "expo-router";
import { type ComponentProps, Fragment } from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useKeyboardVisible } from "../../hooks/useKeyboardVisible";
import { colors } from "../../lib/colors";
import { shadows } from "../../lib/shadows";
import { Plus } from "./icons";

type TabBarRenderer = NonNullable<ComponentProps<typeof Tabs>["tabBar"]>;
type BottomTabBarProps = Parameters<TabBarRenderer>[0];

const BAR_HEIGHT = 68;

// Not a tab: opens the walk-in bill over the tabs
function NewBillButton() {
  const router = useRouter();
  return (
    <Pressable
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        router.push("/bill/new");
      }}
      accessibilityRole="button"
      accessibilityLabel="New bill"
      style={{
        flex: 1,
        height: BAR_HEIGHT,
        alignItems: "center",
        justifyContent: "center",
        gap: 3,
      }}
    >
      <View
        style={{
          width: 56,
          height: 32,
          borderRadius: 16,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.ink,
        }}
      >
        <Plus size={22} color={colors.white} strokeWidth={2.6} />
      </View>
      <Text
        numberOfLines={1}
        maxFontSizeMultiplier={1.2}
        style={{ color: colors.ink, fontSize: 12, fontWeight: "700" }}
      >
        New bill
      </Text>
    </Pressable>
  );
}

export function FloatingTabBar({
  state,
  descriptors,
  navigation,
}: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const keyboardVisible = useKeyboardVisible();

  if (keyboardVisible) return null;

  const bottom = Math.max(insets.bottom, 12) + 4;

  return (
    <View
      pointerEvents="box-none"
      style={{ position: "absolute", left: 0, right: 0, bottom: 0 }}
    >
      {/* Fade the list behind the bar */}
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: bottom + BAR_HEIGHT + 24,
        }}
      >
        <LinearGradient
          colors={["rgba(241,245,249,0)", colors.page]}
          locations={[0, 0.6]}
          style={{ flex: 1 }}
        />
      </View>

      <View
        accessibilityRole="tablist"
        style={[
          {
            height: BAR_HEIGHT,
            marginHorizontal: 12,
            marginBottom: bottom,
            paddingHorizontal: 6,
            flexDirection: "row",
            alignItems: "center",
            borderRadius: 28,
            backgroundColor: colors.white,
          },
          shadows.floating,
        ]}
      >
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const focused = state.index === index;
          const title = options.title ?? route.name;
          const badge = options.tabBarBadge;

          const onPress = () => {
            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              Haptics.selectionAsync();
              navigation.navigate(route.name, route.params);
            }
          };

          return (
            <Fragment key={route.key}>
              <Pressable
                onPress={onPress}
                accessibilityRole="tab"
                accessibilityState={{ selected: focused }}
                accessibilityLabel={
                  options.tabBarAccessibilityLabel ??
                  (badge ? `${title}, ${badge} pending` : title)
                }
                style={{
                  flex: 1,
                  height: BAR_HEIGHT,
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 3,
                }}
              >
                <View
                  style={{
                    width: 56,
                    height: 32,
                    borderRadius: 16,
                    alignItems: "center",
                    justifyContent: "center",
                    // White, not transparent: Android loses the rounded corners
                    backgroundColor: focused ? colors.brand : colors.white,
                  }}
                >
                  {options.tabBarIcon?.({
                    focused,
                    color: focused ? colors.white : colors.muted,
                    size: 22,
                  })}
                  {badge ? (
                    <View
                      style={{
                        position: "absolute",
                        top: -4,
                        right: 4,
                        minWidth: 20,
                        height: 20,
                        paddingHorizontal: 4,
                        borderRadius: 10,
                        borderWidth: 2,
                        borderColor: colors.white,
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: "#dc2626",
                      }}
                    >
                      <Text
                        allowFontScaling={false}
                        style={{
                          color: colors.white,
                          fontSize: 11,
                          lineHeight: 14,
                          fontWeight: "700",
                        }}
                      >
                        {badge}
                      </Text>
                    </View>
                  ) : null}
                </View>

                {/* Always show labels */}
                <Text
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.2}
                  style={{
                    color: focused ? colors.brand : colors.muted,
                    fontSize: 12,
                    fontWeight: focused ? "700" : "500",
                  }}
                >
                  {title}
                </Text>
              </Pressable>
              {index === 0 && <NewBillButton />}
            </Fragment>
          );
        })}
      </View>
    </View>
  );
}
