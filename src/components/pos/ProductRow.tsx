// src/components/pos/ProductRow.tsx
import { memo } from "react";
import { Pressable, Text, View } from "react-native";
import { lineTotalOf } from "../../lib/bill";
import { formatINR } from "../../lib/format";
import type { Product } from "../../types/catalog";
import { QuantityStepper } from "./QuantityStepper";

type Props = {
  product: Product;
  qty: number;
  orderedQty?: number; // set when this product came from the web order
  onChange: (productId: string, qty: number) => void;
  onRemove?: (productId: string) => void; // set only for extras he added himself
};

function ProductRowBase({
  product,
  qty,
  orderedQty,
  onChange,
  onRemove,
}: Props) {
  const selected = qty > 0;
  const { unitPrice } = product;
  const isSpecial = unitPrice !== product.price;
  const overStock = qty > product.stock;
  const lowStock = product.stock <= 5;
  const changed = orderedQty !== undefined && qty !== orderedQty;

  return (
    <View
      className={`flex-row items-center rounded-2xl border-2 bg-white p-3 ${
        selected ? "border-brand-600" : "border-white"
      }`}
    >
      <View className="mr-3 flex-1">
        <Text
          className="text-base font-semibold text-slate-900"
          numberOfLines={2}
        >
          {product.name}
        </Text>

        <View className="mt-0.5 flex-row flex-wrap items-center gap-x-2">
          <Text className="text-base font-bold text-brand-700">
            {formatINR(unitPrice)}
            <Text className="text-sm font-normal text-slate-600">
              {" "}
              / {product.unit}
            </Text>
          </Text>
          {isSpecial && (
            <Text
              accessibilityLabel={`Usual price ${formatINR(product.price)}`}
              className="text-sm text-slate-500 line-through"
            >
              {formatINR(product.price)}
            </Text>
          )}
        </View>

        {isSpecial && (
          <Text className="text-sm font-semibold text-emerald-700">
            Special rate
          </Text>
        )}

        <Text
          className={`text-sm ${
            overStock
              ? "font-semibold text-red-700"
              : lowStock
                ? "font-semibold text-amber-700"
                : "text-slate-600"
          }`}
        >
          {overStock || lowStock
            ? `Only ${product.stock} in stock`
            : `${product.stock} in stock`}
        </Text>

        {orderedQty !== undefined && (
          <Text
            className={`text-sm font-semibold ${changed ? "text-amber-700" : "text-slate-600"}`}
          >
            Ordered {orderedQty}
            {changed ? `, giving ${qty}` : ""}
          </Text>
        )}
      </View>

      <View className="items-center">
        <QuantityStepper
          value={qty}
          label={product.name}
          onChange={(next) => onChange(product.id, next)}
        />
        {/* Fixed height, so the buttons don't jump */}
        <View className="mt-1 min-h-6 justify-center">
          {selected ? (
            <Text className="text-base font-bold text-slate-900">
              {formatINR(lineTotalOf(unitPrice, qty))}
            </Text>
          ) : onRemove ? (
            // Remove an extra item
            <Pressable
              onPress={() => onRemove(product.id)}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel={`Remove ${product.name} from this bill`}
            >
              <Text className="text-sm font-semibold text-red-700">Remove</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}

export const ProductRow = memo(ProductRowBase);
