// New order, step 2: what do they want?
import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import type { Product } from "../../types/catalog";
import { ProductRow } from "../pos/ProductRow";
import { SearchBar } from "../ui/SearchBar";

const SEARCH_FROM = 7; // a shorter list needs no search box

type Props = {
  products: Product[];
  quantities: Record<string, number>;
  onChange: (productId: string, qty: number) => void;
};

export function ItemsStep({ products, quantities, onChange }: Props) {
  const [search, setSearch] = useState("");
  // Sold out = can't be booked, unless already added
  const sellable = products.filter((p) => p.stock > 0 || quantities[p.id]);
  const text = search.trim().toLowerCase();
  const rows = sellable.filter((p) => p.name.toLowerCase().includes(text));

  return (
    <ScrollView
      className="flex-1"
      contentContainerClassName="px-5 pb-6"
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator={false}
    >
      <Text className="mb-3 text-sm text-slate-600">
        Hold + to add fast, or tap the number to type
      </Text>
      {sellable.length >= SEARCH_FROM && (
        <View className="mb-3">
          <SearchBar
            value={search}
            onChangeText={setSearch}
            placeholder="Search products"
          />
        </View>
      )}
      <View className="gap-2.5">
        {rows.map((product) => (
          <ProductRow
            key={product.id}
            product={product}
            qty={quantities[product.id] ?? 0}
            onChange={onChange}
          />
        ))}
      </View>
      {rows.length === 0 && (
        <Text className="py-8 text-center text-base text-slate-600">
          {text ? `No product matches "${search.trim()}"` : "Nothing in stock"}
        </Text>
      )}
    </ScrollView>
  );
}
