// src/app/(tabs)/customers.tsx
// Customer list with search and filters
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Linking,
  Pressable,
  RefreshControl,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCustomerList } from "../../api/customers";
import { CustomerRow } from "../../components/customers/CustomerRow";
import { CustomersSkeleton } from "../../components/customers/CustomersSkeleton";
import { Chip } from "../../components/ui/Chip";
import { LoadError } from "../../components/ui/LoadError";
import { SearchBar } from "../../components/ui/SearchBar";
import { Search } from "../../components/ui/icons";
import { useDebounced } from "../../hooks/useDebounced";
import { colors } from "../../lib/colors";
import { IS_WATER_PLANT } from "../../lib/company";
import type { Customer, CustomerFilter } from "../../types/catalog";

// Gap between rows (cheaper than a margin on every row)
const Separator = () => <View className="h-2.5" />;

export default function CustomersScreen() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<CustomerFilter>("all");
  const search = useDebounced(query.trim());

  const list = useCustomerList(search, filter);
  const { data, error, isPending, isPlaceholderData, refetch } = list;
  const customers = useMemo(() => {
    // Skip a customer that comes on two pages
    const byId = new Map<string, Customer>();
    for (const page of data?.pages ?? [])
      for (const c of page.data) if (!byId.has(c.id)) byId.set(c.id, c);
    return [...byId.values()];
  }, [data]);
  const counts = data?.pages[0]?.counts;

  // Spinner only for a manual pull
  const [pulling, setPulling] = useState(false);
  const refresh = async () => {
    setPulling(true);
    await refetch();
    setPulling(false);
  };

  const loadMore = () => {
    // After an error, wait for the user to retry
    if (list.hasNextPage && !list.isFetching && !error) list.fetchNextPage();
  };

  // Stable function, so rows can skip re-rendering
  const openBill = useCallback(
    (id: string) => {
      Haptics.selectionAsync();
      router.push({
        pathname: "/bill/[customerId]",
        params: { customerId: id },
      });
    },
    [router]
  );

  const callCustomer = useCallback((phone: string) => {
    Linking.openURL(`tel:${phone}`).catch(() =>
      Alert.alert(
        "Can't place the call",
        "This phone can't make calls right now."
      )
    );
  }, []);

  // Searching digits: show phone numbers, not areas
  const searchingPhone = /^[\d\s]+$/.test(query.trim());

  const renderItem = useCallback(
    ({ item }: { item: Customer }) => (
      <CustomerRow
        customer={item}
        showJars={IS_WATER_PLANT}
        showPhone={searchingPhone}
        onPress={openBill}
        onCall={callCustomer}
      />
    ),
    [openBill, callCustomer, searchingPhone]
  );

  const keyExtractor = useCallback((item: Customer) => item.id, []);

  const empty = isPending ? (
    <CustomersSkeleton />
  ) : !data ? (
    <LoadError
      title="Couldn't load customers"
      error={error}
      onRetry={() => refetch()}
    />
  ) : (
    <View className="items-center px-8 pt-16">
      <View className="mb-4 h-16 w-16 items-center justify-center rounded-full bg-slate-200">
        <Search size={28} color={colors.muted} />
      </View>
      <Text className="text-lg font-bold text-slate-900">
        No customers found
      </Text>
      <Text className="mt-1 text-center text-base text-slate-600">
        {search
          ? `Nothing matches "${search}". Check the spelling or try the phone number.`
          : "There are no customers in this list."}
      </Text>
    </View>
  );

  const footer = list.isFetchingNextPage ? (
    <View className="pt-2.5">
      <CustomersSkeleton rows={2} />
    </View>
  ) : error && customers.length > 0 ? (
    <Pressable
      onPress={() =>
        list.isFetchNextPageError ? list.fetchNextPage() : refetch()
      }
      accessibilityRole="button"
      className="mt-3 rounded-xl bg-amber-50 px-3 py-4 active:bg-amber-100"
    >
      <Text className="text-center text-sm font-semibold text-amber-800">
        Couldn't load. Tap to try again.
      </Text>
    </Pressable>
  ) : null;

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-slate-100">
      {/* Fixed header */}
      <View className="px-5 pb-3 pt-4">
        <Text className="text-2xl font-bold text-slate-900">Customers</Text>
        <Text className="mb-4 mt-0.5 text-sm text-slate-600">
          Tap a customer to start a bill
        </Text>

        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search name, area or phone"
        />

        <View className="mt-3 flex-row gap-2">
          <Chip
            label={counts ? `All ${counts.all}` : "All"}
            active={filter === "all"}
            onPress={() => setFilter("all")}
          />
          <Chip
            label={counts ? `Dues ${counts.dues}` : "Dues"}
            active={filter === "dues"}
            onPress={() => setFilter("dues")}
          />
          {/* Jars filter: WATER_PLANT only */}
          {IS_WATER_PLANT && (
            <Chip
              label={counts ? `Jars ${counts.jars}` : "Jars"}
              active={filter === "jars"}
              onPress={() => setFilter("jars")}
            />
          )}
        </View>
      </View>

      <FlatList
        data={customers}
        // Faded while loading a new search
        style={{ opacity: isPlaceholderData ? 0.5 : 1 }}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl
            refreshing={pulling}
            onRefresh={refresh}
            colors={[colors.brand]}
            tintColor={colors.brand}
          />
        }
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ItemSeparatorComponent={Separator}
        // pb-40: space for the floating tab bar
        contentContainerClassName="px-5 pb-40 pt-1"
        showsVerticalScrollIndicator={false}
        // First tap works with the keyboard open
        keyboardShouldPersistTaps="handled"
        // Scrolling closes the keyboard
        keyboardDismissMode="on-drag"
        // Draw few rows, for speed
        initialNumToRender={12}
        maxToRenderPerBatch={10}
        windowSize={9}
        removeClippedSubviews // Android: unmounts rows far off screen to save memory
        ListEmptyComponent={empty}
        ListFooterComponent={footer}
      />
    </SafeAreaView>
  );
}
