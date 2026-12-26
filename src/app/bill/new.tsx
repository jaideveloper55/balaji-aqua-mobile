// src/app/bill/new.tsx
// Walk-in bill: name, phone, products
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  ScrollView,
  Text,
  type TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useProducts } from "../../api/customers";
import { BillSkeleton } from "../../components/pos/BillSkeleton";
import { BillSummaryBar } from "../../components/pos/BillSummaryBar";
import { ProductRow } from "../../components/pos/ProductRow";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { Input } from "../../components/ui/Input";
import { LoadError } from "../../components/ui/LoadError";
import { ScreenHeader } from "../../components/ui/ScreenHeader";
import { SearchBar } from "../../components/ui/SearchBar";
import { useBillSummary } from "../../hooks/useBillSummary";
import { useDiscardGuard } from "../../hooks/useDiscardGuard";
import { sanitizePhone } from "../../lib/format";
import { shadows } from "../../lib/shadows";
import { useBillDraft, WALK_IN_KEY } from "../../stores/billDraft";

const SEARCH_FROM = 7; // a shorter list needs no search box

export default function WalkInBillScreen() {
  const router = useRouter();
  const scrollRef = useRef<ScrollView>(null);
  const nameRef = useRef<TextInput>(null);
  const phoneRef = useRef<TextInput>(null);

  const { data: products, error, refetch } = useProducts();
  const started = useBillDraft((s) => s.draftKey === WALK_IN_KEY);
  const walkIn = useBillDraft((s) => s.walkIn);
  const quantities = useBillDraft((s) => s.quantities);
  const startWalkIn = useBillDraft((s) => s.startWalkIn);
  const setWalkIn = useBillDraft((s) => s.setWalkIn);
  const setQuantity = useBillDraft((s) => s.setQuantity);
  const summary = useBillSummary(null);
  const guard = useDiscardGuard();

  const [search, setSearch] = useState("");
  const [checked, setChecked] = useState(false); // show errors only after Continue

  useEffect(startWalkIn, [startWalkIn]);

  const nameError = walkIn.name.trim() ? undefined : "Enter the customer name";
  const phoneError =
    walkIn.phone.length === 0 || walkIn.phone.length === 10
      ? undefined
      : "Enter all 10 digits, or leave it empty";
  const overStock = summary.lines.find((l) => l.qty > l.product.stock);

  const onContinue = () => {
    setChecked(true);
    const wrong = nameError ? nameRef : phoneError ? phoneRef : null;
    if (wrong) {
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      wrong.current?.focus();
      return;
    }
    router.push("/payment");
  };

  if (!products || !started) {
    return (
      <SafeAreaView className="flex-1 bg-slate-100">
        <ScreenHeader title="New bill" onBack={() => router.back()} />
        {error ? (
          <LoadError
            title="Couldn't load products"
            error={error}
            onRetry={() => refetch()}
          />
        ) : (
          <BillSkeleton />
        )}
      </SafeAreaView>
    );
  }

  // Sold-out products only get in the way, unless already on this bill
  const sellable = products.filter((p) => p.stock > 0 || quantities[p.id]);
  const text = search.trim().toLowerCase();
  const rows = sellable.filter((p) => p.name.toLowerCase().includes(text));

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-slate-100">
      {/* Android needs "padding" too (edge-to-edge) */}
      <KeyboardAvoidingView className="flex-1" behavior="padding">
        <ScreenHeader title="New bill" onBack={() => router.back()} />

        <ScrollView
          ref={scrollRef}
          className="flex-1"
          contentContainerClassName="px-5 pb-6 pt-2"
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          {/* Customer */}
          <View
            style={shadows.card}
            className="mb-5 rounded-2xl bg-white px-4 pt-4"
          >
            <Input
              label="Customer name"
              inputRef={nameRef}
              value={walkIn.name}
              onChangeText={(name) => setWalkIn({ name })}
              error={checked ? nameError : undefined}
              placeholder="e.g. Ravi"
              autoCapitalize="words"
              autoCorrect={false}
              autoComplete="off"
              maxLength={80}
              returnKeyType="next"
              submitBehavior="submit" // Next keeps the keyboard open
              onSubmitEditing={() => phoneRef.current?.focus()}
            />
            <Input
              label="Phone (optional)"
              inputRef={phoneRef}
              value={walkIn.phone}
              onChangeText={(phone) =>
                setWalkIn({ phone: sanitizePhone(phone) })
              }
              error={checked ? phoneError : undefined}
              placeholder="To send the receipt on WhatsApp"
              keyboardType="phone-pad"
              autoComplete="off"
              returnKeyType="done"
            />
          </View>

          <Text className="text-lg font-bold text-slate-900">Products</Text>
          <Text className="mb-3 mt-0.5 text-sm text-slate-600">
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
                onChange={setQuantity}
              />
            ))}
          </View>
          {rows.length === 0 && (
            <Text className="py-8 text-center text-base text-slate-600">
              {text
                ? `No product matches "${search.trim()}"`
                : "Nothing in stock"}
            </Text>
          )}
        </ScrollView>

        <BillSummaryBar
          itemCount={summary.itemCount}
          total={summary.subtotal}
          warning={
            overStock &&
            `${overStock.product.name}: only ${overStock.product.stock} in stock`
          }
          onContinue={onContinue}
        />
      </KeyboardAvoidingView>

      <ConfirmDialog
        visible={guard.asking}
        title="Discard this bill?"
        message="The name, phone and products you entered will be removed."
        cancelLabel="Keep editing"
        confirmLabel="Discard bill"
        onCancel={guard.stay}
        onConfirm={guard.discard}
      />
    </SafeAreaView>
  );
}
