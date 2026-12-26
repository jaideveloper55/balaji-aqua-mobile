// New order, step 1: who is it for?
import { useEffect, useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { useCustomerSearch } from "../../api/orders";
import { colors } from "../../lib/colors";
import { formatINR } from "../../lib/format";
import type { Customer } from "../../types/catalog";
import { Avatar } from "../ui/Avatar";
import { LoadError } from "../ui/LoadError";
import { SearchBar } from "../ui/SearchBar";
import { Shimmer } from "../ui/Shimmer";
import { Check, ChevronRight } from "../ui/icons";

type Props = {
  selectedId?: string;
  onPick: (customer: Customer) => void;
};

const Separator = () => <View className="h-2.5" />;

export function CustomerStep({ selectedId, onPick }: Props) {
  const [typed, setTyped] = useState("");
  const [search, setSearch] = useState("");

  // Search after a short pause, not on every key
  useEffect(() => {
    const timer = setTimeout(() => setSearch(typed.trim()), 300);
    return () => clearTimeout(timer);
  }, [typed]);

  const { data, error, refetch } = useCustomerSearch(search);
  const hidden = data ? data.total - data.customers.length : 0;

  return (
    <View className="flex-1">
      <View className="px-5 pb-3">
        <SearchBar
          value={typed}
          onChangeText={setTyped}
          placeholder="Search name, area or phone"
        />
      </View>

      <FlatList
        data={data?.customers ?? []}
        keyExtractor={(c) => c.id}
        ItemSeparatorComponent={Separator}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="px-5 pb-10"
        renderItem={({ item }) => (
          <CustomerRow
            customer={item}
            selected={item.id === selectedId}
            onPress={() => onPick(item)}
          />
        )}
        ListFooterComponent={
          hidden > 0 ? (
            <Text className="pt-4 text-center text-sm text-slate-600">
              {hidden} more. Search to find them.
            </Text>
          ) : null
        }
        ListEmptyComponent={
          data ? (
            <View className="items-center px-6 pt-10">
              <Text className="text-lg font-bold text-slate-900">
                No customer found
              </Text>
              <Text className="mt-1 text-center text-base text-slate-600">
                {search
                  ? "Check the name, area or phone number. New customers are added on the web."
                  : "Add customers on the web first."}
              </Text>
            </View>
          ) : error ? (
            <LoadError
              title="Couldn't load customers"
              error={error}
              onRetry={() => refetch()}
            />
          ) : (
            <View
              accessible
              accessibilityRole="progressbar"
              accessibilityLabel="Loading customers"
              className="gap-2.5"
            >
              {[0, 1, 2, 3, 4].map((i) => (
                <Shimmer key={i} className="h-[72px] rounded-2xl" />
              ))}
            </View>
          )
        }
      />
    </View>
  );
}

function CustomerRow({
  customer,
  selected,
  onPress,
}: {
  customer: Customer;
  selected: boolean;
  onPress: () => void;
}) {
  const due = customer.outstanding;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${customer.name}, ${customer.phone}${due > 0 ? `, owes ${formatINR(due)}` : ""}`}
      className={`min-h-[72px] flex-row items-center rounded-2xl border-2 bg-white px-3 py-2.5 active:bg-slate-50 ${
        selected ? "border-brand-600" : "border-white"
      }`}
    >
      <Avatar name={customer.name} />
      <View className="mx-3 flex-1">
        <Text
          className="text-base font-semibold text-slate-900"
          numberOfLines={1}
        >
          {customer.name}
        </Text>
        <Text className="text-sm text-slate-600" numberOfLines={1}>
          {[customer.phone, customer.area].filter(Boolean).join(" · ")}
        </Text>
      </View>
      {due > 0 && (
        <Text className="mr-2 text-sm font-semibold text-amber-700">
          Due {formatINR(due)}
        </Text>
      )}
      {selected ? (
        <Check size={20} color={colors.brand} strokeWidth={3} />
      ) : (
        <ChevronRight size={18} color={colors.faint} />
      )}
    </Pressable>
  );
}
