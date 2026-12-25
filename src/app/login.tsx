import { zodResolver } from "@hookform/resolvers/zod";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Alert,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { z } from "zod";
import { useLogin } from "../api/auth";
import { errorMessage } from "../api/client";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { brandGradient } from "../lib/colors";
import { shadows } from "../lib/shadows";

const loginSchema = z.object({
  // Ignore spaces and capitals in the email
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Enter your email")
    .pipe(z.email("Check the email address, for example name@gmail.com")),
  password: z
    .string()
    .min(1, "Enter your password")
    .min(8, "Password must be at least 8 characters"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const passwordRef = useRef<TextInput>(null);
  // Shrink the header while a field is in use. Keyboard events miss vivo's secure keyboard.
  const [typing, setTyping] = useState(false);
  const startTyping = () => setTyping(Platform.OS !== "web");
  useEffect(() => {
    const hidden = Keyboard.addListener("keyboardDidHide", () => {
      // Grow back only when no field is in use
      if (!TextInput.State.currentlyFocusedInput()) setTyping(false);
    });
    return () => hidden.remove();
  }, []);
  const logoSize = typing ? 56 : 144;

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
    mode: "onTouched",
  });

  const login = useLogin();
  // The root layout opens Home by itself
  const onSubmit = (data: LoginForm) =>
    login
      .mutateAsync(data)
      .catch((error) => Alert.alert("Couldn't sign in", errorMessage(error)));

  return (
    <View className="flex-1 bg-brand-600">
      <StatusBar style="light" />

      {/* Android needs "padding" too, or the password is covered */}
      <KeyboardAvoidingView className="flex-1" behavior="padding">
        <ScrollView
          contentContainerClassName="flex-grow"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
          overScrollMode="never"
        >
          <Animated.View entering={FadeIn.duration(250)} className="flex-1">
            {/* Brand header */}
            <LinearGradient
              colors={brandGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                paddingTop: insets.top + (typing ? 8 : 36),
                paddingBottom: typing ? 44 : 72, // extra room: the white sheet overlaps the bottom 32px
                alignItems: "center",
                overflow: "hidden",
              }}
            >
              <Image
                source={require("../../assets/images/balaji-aqua-logo.png")}
                resizeMode="contain"
                accessibilityLabel="Balaji Aqua"
                accessible
                // Style, not a class: the class fails on web
                style={{
                  width: logoSize,
                  height: logoSize,
                  borderRadius: logoSize / 6,
                }}
                className="bg-white"
              />
              {!typing && (
                <Text className="mt-3 text-base text-brand-100">
                  Water Plant ERP
                </Text>
              )}
            </LinearGradient>

            {/* White sheet with the form */}
            {/* -mt-8 pulls it over the gradient */}
            <View
              style={[
                shadows.sheet,
                { paddingBottom: Math.max(insets.bottom, 16) + 16 },
              ]}
              className={`-mt-8 flex-1 rounded-t-[32px] bg-white px-6 ${typing ? "pt-6" : "pt-8"}`}
            >
              <Text className="text-2xl font-bold text-slate-900">
                Welcome back
              </Text>
              {typing ? (
                <View className="h-3" />
              ) : (
                <Text className="mb-6 mt-1 text-base text-slate-600">
                  Sign in to start billing
                </Text>
              )}

              <Controller
                control={control}
                name="email"
                render={({ field: { value, onChange, onBlur } }) => (
                  <Input
                    label="Email"
                    placeholder="name@gmail.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="email"
                    textContentType="emailAddress"
                    returnKeyType="next"
                    submitBehavior="submit" // pressing Next keeps the keyboard open (no flicker)
                    onSubmitEditing={() => passwordRef.current?.focus()}
                    value={value}
                    onChangeText={onChange}
                    onFocus={startTyping}
                    onBlur={onBlur}
                    error={errors.email?.message}
                  />
                )}
              />

              <Controller
                control={control}
                name="password"
                render={({ field: { value, onChange, onBlur } }) => (
                  <Input
                    inputRef={passwordRef}
                    label="Password"
                    placeholder="Enter your password"
                    secureTextEntry
                    autoCapitalize="none"
                    autoComplete="password"
                    returnKeyType="go"
                    onSubmitEditing={handleSubmit(onSubmit)}
                    value={value}
                    onChangeText={onChange}
                    onFocus={startTyping}
                    onBlur={onBlur}
                    error={errors.password?.message}
                  />
                )}
              />

              <View className="mt-2">
                <Button
                  label="Sign in"
                  onPress={handleSubmit(onSubmit)}
                  loading={isSubmitting}
                />
              </View>

              {/* The owner creates accounts */}
              <Text className="mt-5 text-center text-sm text-slate-600">
                Forgot password? Ask your admin to reset it.
              </Text>

              {/* Footer at the bottom */}
              <View className="mt-auto items-center pt-8">
                <Text className="text-sm text-slate-500">
                  Balaji Aqua · v1.0.0
                </Text>
              </View>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
