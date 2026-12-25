import { Redirect } from "expo-router";
import { useAuth } from "../stores/auth";

export default function Index() {
  const signedIn = useAuth((s) => s.user !== null);
  return <Redirect href={signedIn ? "/home" : "/login"} />;
}
