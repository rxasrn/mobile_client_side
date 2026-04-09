import React, { useState, useRef, useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Animated,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Easing,
} from "react-native";
import { MaterialCommunityIcons, Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";

const THEME = {
  base: "#04070B",
  panel: "rgba(18, 26, 36, 0.92)",
  panelSoft: "rgba(255,255,255,0.04)",
  border: "rgba(244, 215, 139, 0.18)",
  text: "#F5F1E8",
  textMuted: "rgba(245, 241, 232, 0.72)",
  textSoft: "rgba(245, 241, 232, 0.52)",
  gold: "#F4D78B",
  goldMuted: "rgba(244, 215, 139, 0.16)",
  blue: "#8FB8FF",
  blueMuted: "rgba(143, 184, 255, 0.10)",
  green: "#4ADE80",
  greenMuted: "rgba(74, 222, 128, 0.10)",
};

const NOTIFICATIONS_DATA = [
  {
    id: "1",
    title: "Appointment Confirmed",
    desc: "Atty. Angelica Parawan has accepted your request for Friday at 2:00 PM.",
    time: "2m ago",
    category: "APPOINTMENT",
    type: "priority",
    icon: "calendar-check",
    color: THEME.green,
    bgColor: THEME.greenMuted,
    read: false,
  },
  {
    id: "2",
    title: "Document Verified",
    desc: "Your Affidavit of Loss has been reviewed and is ready for signing online.",
    time: "1h ago",
    category: "DOCUMENT",
    type: "success",
    icon: "file-certificate-outline",
    color: THEME.blue,
    bgColor: THEME.blueMuted,
    read: false,
  },
  {
    id: "3",
    title: "Payment Received",
    desc: "Your payment of P4,000 for notarial services has been processed successfully.",
    time: "3h ago",
    category: "PAYMENT",
    type: "success",
    icon: "check-circle-outline",
    color: THEME.green,
    bgColor: THEME.greenMuted,
    read: false,
  },
  {
    id: "4",
    title: "New Message",
    desc: "You have a new encrypted message from Counsel regarding your case.",
    time: "5h ago",
    category: "MESSAGE",
    type: "message",
    icon: "chat-processing-outline",
    color: THEME.blue,
    bgColor: THEME.blueMuted,
    read: true,
  },
  {
    id: "5",
    title: "Service Reminder",
    desc: "Your notarial service appointment is coming up on April 15th at 2:30 PM.",
    time: "1d ago",
    category: "REMINDER",
    type: "info",
    icon: "bell-outline",
    color: THEME.gold,
    bgColor: THEME.goldMuted,
    read: true,
  },
  {
    id: "6",
    title: "System Update",
    desc: "We've updated the app with new security features and improvements.",
    time: "2d ago",
    category: "SYSTEM",
    type: "info",
    icon: "shield-check-outline",
    color: THEME.blue,
    bgColor: THEME.blueMuted,
    read: true,
  },
];

export default function NotificationsScreen() {
  const router = useRouter();
  const [notifications, setNotifications] = useState(NOTIFICATIONS_DATA);
  const [animValues] = useState(NOTIFICATIONS_DATA.map(() => new Animated.Value(0)));
  const headerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    animValues.forEach((anim, index) => {
      setTimeout(() => {
        Animated.timing(anim, {
          toValue: 1,
          duration: 400,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }).start();
      }, index * 50);
    });
    Animated.timing(headerAnim, {
      toValue: 1,
      duration: 500,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, []);

  const handleMarkAsRead = (id) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const handleMarkAllAsRead = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleDeleteNotification = (id) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const filteredNotifications = notifications;
  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleBackPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    if (typeof router.canGoBack === "function" && router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/");
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.deepSpace} pointerEvents="none">
        <View style={[styles.plasmaOrb, styles.orbA]} />
        <View style={[styles.plasmaOrb, styles.orbB]} />
      </View>

      <SafeAreaView style={styles.safeArea}>
        <Animated.View
          style={[
            styles.header,
            {
              opacity: headerAnim,
              transform: [
                {
                  translateY: headerAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-20, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <TouchableOpacity style={styles.backBtn} onPress={handleBackPress}>
            <Feather name="chevron-left" size={24} color={THEME.gold} />
          </TouchableOpacity>
          <View style={styles.headerTitleWrap}>
            <Text style={styles.headerTitle}>Notifications</Text>
            {unreadCount > 0 && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
              </View>
            )}
          </View>
          <View style={styles.headerSpacer} />
        </Animated.View>

        {filteredNotifications.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyCircle}>
              <MaterialCommunityIcons name="inbox-off-outline" size={64} color={THEME.gold} />
            </View>
            <Text style={styles.emptyTitle}>No Notifications</Text>
            <Text style={styles.emptySubtitle}>
              You're all caught up!
            </Text>
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            scrollEventThrottle={16}
          >
            {filteredNotifications.map((notif) => (
              <Animated.View
                key={notif.id}
                style={[
                  styles.notifCardWrapper,
                  {
                    opacity: animValues[NOTIFICATIONS_DATA.findIndex((n) => n.id === notif.id)],
                    transform: [
                      {
                        translateY: animValues[
                          NOTIFICATIONS_DATA.findIndex((n) => n.id === notif.id)
                        ].interpolate({
                          inputRange: [0, 1],
                          outputRange: [20, 0],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <LinearGradient
                  colors={
                    !notif.read
                      ? [notif.bgColor, "rgba(255,255,255,0.02)"]
                      : ["transparent", "transparent"]
                  }
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.notifCardGradient}
                >
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => handleMarkAsRead(notif.id)}
                    style={styles.notifCard}
                  >
                    <View
                      style={[
                        styles.notifIconBox,
                        { backgroundColor: notif.bgColor, borderColor: notif.color },
                      ]}
                    >
                      <MaterialCommunityIcons
                        name={notif.icon}
                        size={24}
                        color={notif.color}
                      />
                    </View>

                    <View style={styles.notifContent}>
                      <View style={styles.notifTitleRow}>
                        <Text style={styles.notifTitle}>{notif.title}</Text>
                        {!notif.read && <View style={styles.unreadIndicator} />}
                      </View>
                      <Text style={styles.notifDesc} numberOfLines={2}>
                        {notif.desc}
                      </Text>
                      <View style={styles.notifFooter}>
                        <Text style={styles.notifTime}>{notif.time}</Text>
                        <View style={[styles.categoryBadge, { backgroundColor: notif.bgColor }]}>
                          <Text style={styles.categoryText}>{notif.category}</Text>
                        </View>
                      </View>
                    </View>

                    <TouchableOpacity
                      onPress={() => handleDeleteNotification(notif.id)}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      style={styles.deleteBtn}
                    >
                      <MaterialCommunityIcons
                        name="close-circle-outline"
                        size={20}
                        color={THEME.textSoft}
                      />
                    </TouchableOpacity>
                  </TouchableOpacity>
                </LinearGradient>
              </Animated.View>
            ))}
            <View style={{ height: 20 }} />
          </ScrollView>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.base },
  deepSpace: { ...StyleSheet.absoluteFillObject },
  plasmaOrb: {
    position: "absolute",
    width: 340,
    height: 340,
    borderRadius: 170,
    opacity: 0.12,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 80,
  },
  orbA: { top: 40, left: -100, backgroundColor: "#1A2536" },
  orbB: { bottom: -80, right: -100, backgroundColor: "#121A26" },
  safeArea: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  backBtn: { width: 40, height: 40, justifyContent: "center", alignItems: "center" },
  headerTitleWrap: { flex: 1, marginLeft: 12, flexDirection: "row", alignItems: "center" },
  headerTitle: { color: THEME.text, fontSize: 28, fontWeight: "900" },
  unreadBadge: {
    marginLeft: 12,
    backgroundColor: THEME.gold,
    borderRadius: 12,
    minWidth: 28,
    height: 28,
    justifyContent: "center",
    alignItems: "center",
  },
  unreadBadgeText: { color: THEME.base, fontWeight: "900", fontSize: 13 },
  headerSpacer: { width: 40, height: 40 },
  emptyState: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 24 },
  emptyCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: THEME.goldMuted,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    borderWidth: 2,
    borderColor: "rgba(244, 215, 139, 0.3)",
  },
  emptyTitle: { color: THEME.text, fontSize: 22, fontWeight: "900", marginBottom: 6 },
  emptySubtitle: { color: THEME.textMuted, fontSize: 14, textAlign: "center", lineHeight: 20 },
  scrollContent: { paddingHorizontal: 16, paddingTop: 8 },
  notifCardWrapper: { marginBottom: 12 },
  notifCardGradient: { borderRadius: 18, padding: 1 },
  notifCard: {
    backgroundColor: "rgba(18, 26, 36, 0.8)",
    borderRadius: 18,
    padding: 16,
    flexDirection: "row",
    alignItems: "flex-start",
    borderWidth: 1,
    borderColor: THEME.border,
  },
  notifIconBox: {
    width: 50,
    height: 50,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    marginRight: 14,
  },
  notifContent: { flex: 1 },
  notifTitleRow: { flexDirection: "row", alignItems: "center", marginBottom: 6 },
  notifTitle: { color: THEME.text, fontSize: 15, fontWeight: "800", flex: 1 },
  unreadIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: THEME.gold,
    marginLeft: 8,
  },
  notifDesc: { color: THEME.textMuted, fontSize: 13, lineHeight: 18, marginBottom: 8 },
  notifFooter: { flexDirection: "row", alignItems: "center", gap: 8 },
  notifTime: { color: THEME.textSoft, fontSize: 11, fontWeight: "600" },
  categoryBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  categoryText: { color: THEME.text, fontSize: 9, fontWeight: "800", letterSpacing: 0.5 },
  deleteBtn: { padding: 4, marginLeft: 8 },
});
