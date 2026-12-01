import { AuthScreen } from "./auth/AuthScreen";
import { s } from "./auth/styles";
import { SafeAreaView, ScrollView } from "./mobile";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Linking,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import { clearPlanReminders } from "./notifications";

export function AuthGate({ children }: { children: (userId: string) => React.ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  useEffect(() => {
    let active = true;
    let ready = false;
    let observedAuthEvent = false;
    let latest: Session | null = null;
    let latestUserId = "";
    async function acceptEmailLink(url: string | null) {
      if (!url || !url.startsWith("nook://auth/callback")) return;
      const fragment = url.split("#")[1] ?? url.split("?")[1] ?? "";
      const params = new URLSearchParams(fragment);
      const access_token = params.get("access_token");
      const refresh_token = params.get("refresh_token");
      if (access_token && refresh_token) {
        const { error } = await supabase.auth.setSession({ access_token, refresh_token });
        if (error) throw error;
      }
    }
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      observedAuthEvent = true;
      latest = next;
      if (ready) {
        if (!next || latestUserId !== next.user.id) clearPlanReminders().catch(() => {});
        latestUserId = next?.user.id ?? "";
        AsyncStorage.setItem("nook-reminder-owner", latestUserId).catch(() => {});
      }
      if (active && ready) setSession(next);
    });
    (async () => {
      const { data: initial, error } = await supabase.auth.getSession();
      if (error) throw error;
      if (!observedAuthEvent) latest = initial.session;
      const previousOwner = await AsyncStorage.getItem("nook-reminder-owner");
      latestUserId = latest?.user.id ?? "";
      if (!latestUserId || previousOwner !== latestUserId) await clearPlanReminders().catch(() => {});
      await AsyncStorage.setItem("nook-reminder-owner", latestUserId);
      ready = true;
      if (active) setSession(latest);
    })().catch(() => { ready = true; if (active) setSession(null); });
    const confirmationFailed = () => Alert.alert("Confirmation failed", "Please open the newest confirmation email.");
    Linking.getInitialURL().then(acceptEmailLink).catch(confirmationFailed);
    const link = Linking.addEventListener("url", ({ url }) => { acceptEmailLink(url).catch(confirmationFailed); });
    return () => { active = false; data.subscription.unsubscribe(); link.remove(); };
  }, []);
  if (session === undefined) return <SafeAreaView style={s.safe}><Text style={s.title}>Opening Nook…</Text></SafeAreaView>;
  if (!session) return <AuthScreen />;
  return <React.Fragment key={session.user.id}>{children(session.user.id)}</React.Fragment>;
}
