import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';

const THEME = {
  base: '#04070B',
  plasmaA: '#1A2536',
  plasmaB: '#121A26',
  card: 'rgba(18, 26, 36, 0.9)',
  text: '#F5F1E8',
  textMuted: 'rgba(245, 241, 232, 0.78)',
  gold: ['#F4D78B', '#D7B14A', '#8C6212'],
  glassBorder: 'rgba(244, 215, 139, 0.22)',
  online: '#4ADE80',
};

export default function MessageAttorney() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const attorneyName = typeof params.attorney === 'string' && params.attorney.trim().length > 0
    ? params.attorney
    : 'Angelica Parawan';

  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'm1',
      direction: 'incoming',
      text: 'Good day! I reviewed the corporate documents you sent. Would you like to proceed with trademark filing today?',
      time: '02:14 PM',
    },
    {
      id: 'm2',
      direction: 'outgoing',
      text: "Yes, Attorney. I'm ready and I have the secondary documents prepared.",
      time: '02:15 PM',
    },
  ]);

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const scrollRef = useRef(null);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 0.4, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])
    ).start();
  }, [pulseAnim]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollToEnd({ animated: true });
    }
  }, [messages]);

  const handleBackPress = () => {
    if (typeof router.canGoBack === 'function' && router.canGoBack()) {
      router.back();
      return;
    }

    router.replace('/my-appointments');
  };

  const handleSend = () => {
    const trimmed = message.trim();
    if (!trimmed) return;

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const stamp = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    setMessages((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        direction: 'outgoing',
        text: trimmed,
        time: stamp,
      },
    ]);
    setMessage('');
  };

  const QuickAction = ({ icon, label }) => (
    <TouchableOpacity
      style={styles.actionChip}
      onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
    >
      <MaterialCommunityIcons name={icon} size={16} color={THEME.gold[1]} />
      <Text style={styles.actionText}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.deepSpace} pointerEvents="none">
        <View style={[styles.plasmaOrb, { top: 0, right: -100, backgroundColor: THEME.plasmaA }]} />
        <View style={[styles.plasmaOrb, { bottom: 100, left: -100, backgroundColor: THEME.plasmaB }]} />
      </View>

      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBackPress} style={styles.backBtn}>
            <Feather name="chevron-left" size={28} color={THEME.gold[0]} />
          </TouchableOpacity>

          <View style={styles.profileInfo}>
            <View style={styles.avatarWrap}>
              <Text style={styles.avatarTxt}>AP</Text>
              <Animated.View style={[styles.statusDot, { opacity: pulseAnim }]} />
            </View>
            <View style={styles.profileTextWrap}>
              <Text style={styles.attorneyName}>{attorneyName}</Text>
              <Text style={styles.statusLabel}>SECURE LINE - ONLINE</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.endConsultationBtn}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
              router.push(`/consultation-feedback?attorney=${encodeURIComponent(attorneyName)}`);
            }}
          >
            <LinearGradient colors={['rgba(244, 215, 139, 0.2)', 'rgba(244, 215, 139, 0.05)']} style={styles.endConsultationGradient}>
              <Ionicons name="log-out-outline" size={18} color={THEME.gold[1]} />
              <Text style={styles.endConsultationText}>End</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <View style={styles.securityBanner}>
          <MaterialCommunityIcons name="shield-lock-outline" size={14} color={THEME.gold[1]} />
          <Text style={styles.securityText}>End-to-end encrypted for your privacy.</Text>
        </View>

        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.chatContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {messages.map((item) =>
            item.direction === 'incoming' ? (
              <View key={item.id} style={styles.incomingWrapper}>
                <LinearGradient
                  colors={[THEME.glassBorder, 'rgba(255,255,255,0.04)']}
                  style={styles.incomingBubble}
                >
                  <Text style={styles.msgText}>{item.text}</Text>
                  <Text style={styles.timeText}>{item.time}</Text>
                </LinearGradient>
              </View>
            ) : (
              <View key={item.id} style={styles.outgoingWrapper}>
                <LinearGradient colors={['#1A2536', '#0A1119']} style={styles.outgoingBubble}>
                  <Text style={styles.msgText}>{item.text}</Text>
                  <Text style={styles.timeTextOut}>{item.time}</Text>
                </LinearGradient>
                <Ionicons
                  name="checkmark-done"
                  size={14}
                  color={THEME.gold[1]}
                  style={styles.messageSeenIcon}
                />
              </View>
            )
          )}
        </ScrollView>

        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.inputSection}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.quickActions}>
              <QuickAction icon="image-outline" label="Upload Image" />
              <QuickAction icon="file-upload-outline" label="Upload File" />
            </ScrollView>

            <View style={styles.inputRow}>
              <TouchableOpacity style={styles.attachBtn}>
                <Feather name="plus" size={24} color={THEME.text} />
              </TouchableOpacity>

              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.textInput}
                  placeholder="Message Attorney..."
                  placeholderTextColor={THEME.textMuted}
                  value={message}
                  onChangeText={setMessage}
                  multiline
                />
              </View>

              <TouchableOpacity
                style={[styles.sendBtn, !message.trim() && { opacity: 0.5 }]}
                onPress={handleSend}
              >
                <LinearGradient colors={THEME.gold} style={styles.sendGradient}>
                  <Ionicons name="send" size={18} color={THEME.base} />
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.base },
  deepSpace: { ...StyleSheet.absoluteFillObject },
  plasmaOrb: {
    position: 'absolute',
    width: 350,
    height: 350,
    borderRadius: 175,
    opacity: 0.15,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 60,
  },
  safeArea: { flex: 1 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  profileInfo: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  profileTextWrap: { marginLeft: 12, flexShrink: 1 },
  avatarWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1A2536',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.gold[1],
  },
  avatarTxt: { color: THEME.text, fontWeight: '800', fontSize: 16 },
  statusDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: THEME.online,
    borderWidth: 2,
    borderColor: THEME.base,
  },
  attorneyName: { color: THEME.text, fontSize: 16, fontWeight: '800' },
  statusLabel: { color: THEME.online, fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  securityBanner: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    backgroundColor: 'rgba(244, 215, 139, 0.05)',
  },
  securityText: { color: THEME.gold[0], fontSize: 12, marginLeft: 8, fontWeight: '700' },

  chatContent: { padding: 20, paddingBottom: 8 },
  incomingWrapper: { alignSelf: 'flex-start', maxWidth: '87%', marginBottom: 20 },
  incomingBubble: { padding: 16, borderRadius: 20, borderTopLeftRadius: 4, paddingBottom: 8 },
  outgoingWrapper: { alignSelf: 'flex-end', maxWidth: '87%', marginBottom: 20 },
  outgoingBubble: {
    padding: 16,
    borderRadius: 20,
    borderTopRightRadius: 4,
    paddingBottom: 8,
    borderWidth: 1,
    borderColor: THEME.glassBorder,
  },
  msgText: { color: THEME.text, fontSize: 15, lineHeight: 22 },
  timeText: { color: 'rgba(245, 241, 232, 0.8)', fontSize: 11, marginTop: 6, textAlign: 'right' },
  timeTextOut: { color: THEME.gold[0], fontSize: 11, marginTop: 6, textAlign: 'right', opacity: 0.9 },
  messageSeenIcon: { alignSelf: 'flex-end', marginRight: 5, marginTop: 3 },

  inputSection: { paddingBottom: 10, backgroundColor: THEME.base },
  quickActions: { paddingHorizontal: 20, marginBottom: 15 },
  actionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    marginRight: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  actionText: { color: THEME.text, fontSize: 12, marginLeft: 8, fontWeight: '600' },

  inputRow: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 20, paddingVertical: 10 },
  attachBtn: { width: 48, height: 48, justifyContent: 'center', alignItems: 'center', marginBottom: 2 },
  inputContainer: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 10,
    marginHorizontal: 10,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  textInput: { color: THEME.text, fontSize: 15 },
  sendBtn: { width: 48, height: 48, borderRadius: 24, overflow: 'hidden' },
  sendGradient: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  endConsultationBtn: { borderRadius: 12, overflow: 'hidden' },
  endConsultationGradient: { paddingHorizontal: 12, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 6 },
  endConsultationText: { color: THEME.gold[1], fontSize: 13, fontWeight: '800' },
});
