// src/components/pos/AddProductSheet.tsx
// Bottom sheet listing products not on the bill yet. Tap one to add it.
import { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { formatINR } from "../../lib/format";
import { priceFor, type Product } from "../../mocks/products";
import { Plus, Search } from "../ui/icons";

type Props = {
  visible: boolean;
  customerId: string;
  candidates: Product[]; // products NOT on the bill yet
  onAdd: (productId: string) => void;
  onClose: () => void;
};

export function AddProductSheet({
  visible,
  customerId,
  candidates,
  onAdd,
  onClose,
}: Props) {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const list = q
    ? candidates.filter((p) => p.name.toLowerCase().includes(q))
    : candidates;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose} // Android hardware back closes the sheet
    >
      {/* Dark backdrop: tapping it closes the sheet */}
      <Pressable
        className="flex-1 bg-black/40"
        onPress={onClose}
        accessibilityLabel="Close"
      />

      <View
        style={{ paddingBottom: Math.max(insets.bottom, 12) }}
        className="max-h-[75%] rounded-t-[28px] bg-white px-5 pt-3"
      >
        <View className="mb-3 h-1.5 w-12 self-center rounded-full bg-slate-200" />
        <View className="mb-3 flex-row items-center justify-between">
          <Text className="text-xl font-bold text-slate-900">Add product</Text>
          <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button">
            <Text className="text-base font-semibold text-brand-600">Done</Text>
          </Pressable>
        </View>

        {/* Search only appears when the list is long enough to need it */}
        {candidates.length > 6 && (
          <View className="mb-3 h-12 flex-row items-center rounded-2xl bg-slate-100 px-3.5">
            <Search size={20} color="#94a3b8" />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search products"
              placeholderTextColor="#94a3b8"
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
            <Text className="py-8 text-center text-base text-slate-500">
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
                  <Text className="mt-0.5 text-sm text-slate-500">
                    {formatINR(priceFor(customerId, p))} / {p.unit} · {p.stock}{" "}
                    in stock
                  </Text>
                </View>
                <View className="h-11 w-11 items-center justify-center rounded-xl bg-brand-600">
                  <Plus size={20} color="#fff" strokeWidth={2.6} />
                </View>
              </Pressable>
            ))
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}
