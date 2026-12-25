// src/components/pos/AddProductSheet.tsx
// Bottom sheet to add a product to the bill
import { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, inputColors } from "../../lib/colors";
import { formatINR } from "../../lib/format";
import type { Product } from "../../types/catalog";
import { Plus, Search } from "../ui/icons";

type Props = {
  visible: boolean;
  candidates: Product[]; // products NOT on the bill yet
  onAdd: (productId: string) => void;
  onClose: () => void;
};

export function AddProductSheet({
  visible,
  candidates,
  onAdd,
  onClose,
}: Props) {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");

  // Search only for a long list, or while text is typed
  const searchable = candidates.length > 6 || query !== "";

  const close = () => {
    setQuery(""); // the next visit starts with the full list
    onClose();
  };

  const q = query.trim().toLowerCase();
  const list = q
    ? candidates.filter((p) => p.name.toLowerCase().includes(q))
    : candidates;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade" // the backdrop fades in, only the sheet moves up
      statusBarTranslucent
      onRequestClose={close} // Android hardware back closes the sheet
    >
      {/* Backdrop: tap to close */}
      <Pressable
        className="absolute inset-0 bg-black/40"
        onPress={close}
        accessibilityLabel="Close"
      />

      {/* Tall sheet for a long list, so the keyboard can't cover search */}
      <Animated.View
        // Not SlideInDown: the sheet floats too high on Android
        entering={FadeInDown.duration(220)}
        style={{
          marginTop: "auto",
          maxHeight: "85%",
          height: searchable ? "85%" : undefined,
          paddingBottom: Math.max(insets.bottom, 12),
          paddingHorizontal: 20,
          paddingTop: 12,
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          backgroundColor: colors.white,
        }}
      >
        <View className="mb-3 h-1.5 w-12 self-center rounded-full bg-slate-300" />
        <View className="mb-3 flex-row items-center justify-between">
          <Text className="text-xl font-bold text-slate-900">Add product</Text>
          <Pressable onPress={close} hitSlop={10} accessibilityRole="button">
            <Text className="text-base font-semibold text-brand-600">Done</Text>
          </Pressable>
        </View>

        {searchable && (
          <View className="mb-3 h-12 flex-row items-center rounded-2xl bg-slate-100 px-3.5">
            <Search size={20} color={colors.muted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search products"
              placeholderTextColor={colors.placeholder}
              {...inputColors}
              autoCorrect={false}
              className="h-full flex-1 px-2.5 py-0 text-base text-slate-900"
            />
          </View>
        )}

        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {list.length === 0 ? (
            <Text className="py-8 text-center text-base text-slate-600">
              {candidates.length === 0
                ? "All products are on this bill."
                : "No product matches."}
            </Text>
          ) : (
            list.map((p) => (
              <Pressable
                key={p.id}
                onPress={() => onAdd(p.id)} // added with qty 1, and it leaves this list
                accessibilityRole="button"
                accessibilityLabel={`Add ${p.name}`}
                className="flex-row items-center border-b border-slate-100 py-3.5 active:bg-slate-50"
              >
                <View className="flex-1">
                  <Text className="text-base font-semibold text-slate-900">
                    {p.name}
                  </Text>
                  <Text className="mt-0.5 text-sm text-slate-600">
                    {formatINR(p.unitPrice)} / {p.unit} · {p.stock}{" "}
                    in stock
                  </Text>
                </View>
                <View className="h-11 w-11 items-center justify-center rounded-xl bg-brand-600">
                  <Plus size={20} color={colors.white} strokeWidth={2.6} />
                </View>
              </Pressable>
            ))
          )}
        </ScrollView>
      </Animated.View>
    </Modal>
  );
}
