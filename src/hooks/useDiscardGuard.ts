// src/hooks/useDiscardGuard.ts
// Asks before a half-made bill is lost
import { useNavigation } from "expo-router";
import { useEffect, useState } from "react";
import { isDraftPristine, useBillDraft } from "../stores/billDraft";

export function useDiscardGuard() {
  const navigation = useNavigation();
  // The "go back" waiting for the answer
  const [leaving, setLeaving] = useState<
    Parameters<typeof navigation.dispatch>[0] | null
  >(null);

  useEffect(() => {
    const unsubscribe = navigation.addListener("beforeRemove", (e) => {
      if (isDraftPristine()) return;
      e.preventDefault();
      setLeaving(e.data.action);
    });
    return unsubscribe;
  }, [navigation]);

  return {
    asking: leaving !== null,
    stay: () => setLeaving(null),
    discard: () => {
      if (!leaving) return;
      setLeaving(null);
      useBillDraft.getState().clear(); // an empty draft closes without asking again
      navigation.dispatch(leaving);
    },
  };
}
