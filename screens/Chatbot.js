import React, { useMemo, useRef, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from 'react-native';
import { Feather, MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

const { width, height } = Dimensions.get('window');

const THEME = {
  base: '#04070B',
  panel: 'rgba(16, 24, 36, 0.95)',
  panelBorder: 'rgba(244, 215, 139, 0.24)',
  aiBubble: 'rgba(244, 215, 139, 0.14)',
  userBubble: 'rgba(32, 50, 75, 0.9)',
  inputBg: 'rgba(255,255,255,0.06)',
  textDark: '#04070B',
  textLight: '#F5F1E8',
  textMuted: 'rgba(245, 241, 232, 0.62)',
  gold: ['#F4D78B', '#D7B14A', '#8C6212'],
  glassBorder: 'rgba(244, 215, 139, 0.15)',
  online: '#4ADE80',
};

export default function BatasMoChat({ onBack = () => {} }) {
  const scrollRef = useRef(null);
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'm1',
      author: 'ai',
      text: 'Hello. I am your BatasMo AI assistant. Ask me anything about legal services, appointments, or fees.',
      time: 'Now',
    },
    {
      id: 'm2',
      author: 'user',
      text: 'I need help understanding notarial fees for a property sale.',
      time: 'Now',
    },
    {
      id: 'm3',
      author: 'ai',
      text: 'For most requests, fees depend on document type and complexity. I can help estimate if you tell me the document you need notarized.',
      time: 'Now',
    },
  ]);

  const quickPrompts = useMemo(
    () => ['Notarial fee estimate', 'Track my request', 'Find an attorney', 'Book consultation'],
    []
  );

  const appendAiReply = (query) => {
    const reply = {
      id: `m-${Date.now()}-ai`,
      author: 'ai',
      text: `Got it. For "${query}", I can guide you step by step and suggest the fastest next action in the app.`,
      time: 'Now',
    };
    setMessages((prev) => [...prev, reply]);
    requestAnimationFrame(() => scrollRef.current?.scrollToEnd({ animated: true }));
  };

  const handleSend = () => {
    const trimmed = inputText.trim();
    if (!trimmed) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});

    const userMessage = {
      id: `m-${Date.now()}-user`,
      author: 'user',
      text: trimmed,
      time: 'Now',
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');

    requestAnimationFrame(() => scrollRef.current?.scrollToEnd({ animated: true }));
    setTimeout(() => appendAiReply(trimmed), 420);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <LinearGradient
        colors={['rgba(4,7,11,0.28)', 'rgba(4,7,11,0.18)', 'rgba(4,7,11,0.05)']}
        style={StyleSheet.absoluteFill}
      />

      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.keyboardWrap}>
          <View style={styles.floatingShell}>
            <LinearGradient
              pointerEvents="none"
              colors={['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.02)', 'rgba(255,255,255,0.00)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.frostLayer}
            />
            <View pointerEvents="none" style={styles.floatingBorderGlow} />
            <View style={styles.dragHandle} />

            <View style={styles.header}>
              <View style={styles.headerInfo}>
                <View style={styles.avatarContainer}>
                  <View style={styles.botAvatar}>
                    <MaterialCommunityIcons name="robot-outline" size={18} color={THEME.textLight} />
                  </View>
                  <View style={styles.onlineIndicator} />
                </View>
                <View>
                  <Text style={styles.headerTitle}>BatasMo AI</Text>
                  <Text style={styles.headerStatus}>Floating Assistant</Text>
                </View>
              </View>

              <TouchableOpacity onPress={onBack} style={styles.closeBtn}>
                <Feather name="x" size={18} color={THEME.textLight} />
              </TouchableOpacity>
            </View>

            <View style={styles.encryptContainer}>
              <View style={styles.encryptPill}>
                <Feather name="lock" size={10} color={THEME.textMuted} />
                <Text style={styles.encryptText}>Encrypted session</Text>
              </View>
            </View>

            <ScrollView
              ref={scrollRef}
              contentContainerStyle={styles.chatScroll}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="always"
            >
              {messages.map((message) => {
                const isUser = message.author === 'user';
                return (
                  <View
                    key={message.id}
                    style={[styles.messageRow, isUser ? styles.userMessageRow : styles.aiMessageRow]}
                  >
                    {!isUser && (
                      <View style={styles.miniBotAvatar}>
                        <MaterialCommunityIcons name="robot-outline" size={12} color={THEME.textLight} />
                      </View>
                    )}

                    <View style={[styles.messageBubble, isUser ? styles.userBubble : styles.aiBubble]}>
                      <Text style={[styles.messageText, isUser ? styles.userText : styles.aiText]}>{message.text}</Text>
                      <Text style={styles.timeText}>{message.time}</Text>
                    </View>
                  </View>
                );
              })}
            </ScrollView>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.chipScroll}
              contentContainerStyle={styles.chipContent}
            >
              {quickPrompts.map((label) => (
                <TouchableOpacity
                  key={label}
                  style={styles.chip}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                    setInputText(label);
                  }}
                >
                  <Text style={styles.chipText}>{label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.inputBar}>
              <View style={styles.inputGlass}>
                <TextInput
                  style={styles.textInput}
                  placeholder="Ask BatasMo AI..."
                  placeholderTextColor={THEME.textMuted}
                  value={inputText}
                  onChangeText={setInputText}
                  keyboardAppearance="dark"
                  onSubmitEditing={handleSend}
                  returnKeyType="send"
                  blurOnSubmit={false}
                />
              </View>
              <TouchableOpacity onPress={handleSend} activeOpacity={0.88}>
                <LinearGradient colors={THEME.gold} style={styles.sendBtn}>
                  <Ionicons name="arrow-up" size={20} color={THEME.base} />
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
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  safeArea: {
    flex: 1,
  },
  keyboardWrap: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 12,
    paddingBottom: 10,
  },
  floatingShell: {
    alignSelf: 'center',
    width: Math.min(width - 22, 420),
    height: Math.min(height * 0.76, 640),
    borderRadius: 28,
    borderWidth: 1,
    borderColor: THEME.panelBorder,
    backgroundColor: THEME.panel,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
  },
  frostLayer: {
    ...StyleSheet.absoluteFillObject,
  },
  floatingBorderGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 90,
    backgroundColor: 'rgba(244, 215, 139, 0.03)',
  },
  dragHandle: {
    width: 44,
    height: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(245, 241, 232, 0.35)',
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  headerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    marginRight: 10,
  },
  botAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1A2536',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.glassBorder,
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 1,
    right: 1,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: THEME.online,
    borderWidth: 2,
    borderColor: THEME.base,
  },
  headerTitle: {
    color: THEME.textLight,
    fontSize: 15,
    fontWeight: '900',
  },
  headerStatus: {
    color: THEME.textMuted,
    fontSize: 10,
    fontWeight: '700',
    marginTop: 2,
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  encryptContainer: {
    alignItems: 'center',
    marginBottom: 8,
  },
  encryptPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  encryptText: {
    color: THEME.textMuted,
    fontSize: 10,
    marginLeft: 6,
    fontWeight: '600',
  },
  chatScroll: {
    paddingHorizontal: 12,
    paddingTop: 4,
    paddingBottom: 10,
  },
  messageRow: {
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  aiMessageRow: {
    alignSelf: 'flex-start',
    maxWidth: '88%',
  },
  userMessageRow: {
    alignSelf: 'flex-end',
    maxWidth: '84%',
  },
  miniBotAvatar: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#1A2536',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
    marginBottom: 4,
  },
  messageBubble: {
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  aiBubble: {
    backgroundColor: THEME.aiBubble,
    borderBottomLeftRadius: 5,
  },
  userBubble: {
    backgroundColor: THEME.userBubble,
    borderBottomRightRadius: 5,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
  aiText: {
    color: THEME.textLight,
  },
  userText: {
    color: THEME.textLight,
  },
  timeText: {
    color: THEME.textMuted,
    fontSize: 10,
    marginTop: 6,
    alignSelf: 'flex-end',
  },
  chipScroll: {
    maxHeight: 44,
  },
  chipContent: {
    paddingHorizontal: 12,
    gap: 8,
    alignItems: 'center',
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.glassBorder,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  chipText: {
    color: THEME.textLight,
    fontSize: 12,
    fontWeight: '700',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    paddingBottom: Platform.OS === 'ios' ? 12 : 10,
  },
  inputGlass: {
    flex: 1,
    height: 46,
    backgroundColor: THEME.inputBg,
    borderRadius: 23,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 14,
    justifyContent: 'center',
    marginRight: 10,
  },
  textInput: {
    color: THEME.textLight,
    fontSize: 15,
  },
  sendBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
  },
});