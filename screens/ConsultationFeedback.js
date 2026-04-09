import React, { useState, useRef, useEffect } from 'react';
import {
  Animated,
  Easing,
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
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';

const THEME = {
  base: '#04070B',
  plasmaA: '#1A2536',
  plasmaB: '#121A26',
  card: 'rgba(18, 26, 36, 0.9)',
  text: '#F5F1E8',
  textMuted: 'rgba(245, 241, 232, 0.72)',
  gold: ['#F4D78B', '#D7B14A', '#8C6212'],
  glassBorder: 'rgba(244, 215, 139, 0.22)',
  green: '#4ADE80',
};

export default function ConsultationFeedback() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const attorneyName = typeof params.attorney === 'string' && params.attorney.trim().length > 0
    ? params.attorney
    : 'Angelica Parawan';

  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const scaleAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const successScale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 400,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        friction: 8,
        tension: 40,
      }),
    ]).start();
  }, [scaleAnim, opacityAnim]);

  useEffect(() => {
    if (submitted) {
      Animated.spring(successScale, {
        toValue: 1,
        useNativeDriver: true,
        friction: 6,
        tension: 50,
      }).start();

      const timer = setTimeout(() => {
        router.back();
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [submitted, router]);

  const handleRating = (value) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setRating(value);
  };

  const handleSubmitFeedback = () => {
    if (rating === 0) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={styles.deepSpace} pointerEvents="none">
          <View style={[styles.plasmaOrb, { top: 0, right: -100, backgroundColor: THEME.plasmaA }]} />
          <View style={[styles.plasmaOrb, { bottom: 100, left: -100, backgroundColor: THEME.plasmaB }]} />
        </View>

        <SafeAreaView style={styles.safeArea}>
          <Animated.View
            style={[
              styles.successContainer,
              {
                transform: [{ scale: successScale }],
                opacity: successScale.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: [0, 1, 1],
                }),
              },
            ]}
          >
            <View style={styles.successCircle}>
              <MaterialCommunityIcons name="check" size={60} color={THEME.green} />
            </View>
            <Text style={styles.successTitle}>Thank You!</Text>
            <Text style={styles.successMsg}>Your feedback has been submitted successfully.</Text>
          </Animated.View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.deepSpace} pointerEvents="none">
        <View style={[styles.plasmaOrb, { top: 0, right: -100, backgroundColor: THEME.plasmaA }]} />
        <View style={[styles.plasmaOrb, { bottom: 100, left: -100, backgroundColor: THEME.plasmaB }]} />
      </View>

      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="chevron-left" size={28} color={THEME.gold[0]} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Consultation Feedback</Text>
          <View style={{ width: 40 }} />
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <Animated.View
              style={[
                styles.feedbackCard,
                {
                  opacity: opacityAnim,
                  transform: [{ scale: scaleAnim }],
                },
              ]}
            >
              {/* Attorney Info */}
              <View style={styles.attorneySection}>
                <View style={styles.attorneyHeader}>
                  <View style={styles.avatarWrap}>
                    <Text style={styles.avatarTxt}>
                      {attorneyName
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </Text>
                  </View>
                  <View style={styles.attorneyInfo}>
                    <Text style={styles.attorneyName}>{attorneyName}</Text>
                    <Text style={styles.consultationTime}>Consultation ended • 02:45 PM</Text>
                  </View>
                </View>
              </View>

              {/* Rating Section */}
              <View style={styles.ratingSection}>
                <Text style={styles.sectionTitle}>How was your consultation?</Text>
                <Text style={styles.sectionSubtitle}>
                  Your rating helps us improve our services
                </Text>

                <View style={styles.starsContainer}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <TouchableOpacity
                      key={star}
                      onPress={() => handleRating(star)}
                      activeOpacity={0.8}
                      style={styles.starBtn}
                    >
                      <MaterialCommunityIcons
                        name={rating >= star ? 'star' : 'star-outline'}
                        size={44}
                        color={rating >= star ? THEME.gold[0] : 'rgba(255, 255, 255, 0.2)'}
                      />
                    </TouchableOpacity>
                  ))}
                </View>

                {rating > 0 && (
                  <View style={styles.ratingLabel}>
                    <Text style={styles.ratingText}>
                      {rating === 1 && 'Poor'}
                      {rating === 2 && 'Fair'}
                      {rating === 3 && 'Good'}
                      {rating === 4 && 'Very Good'}
                      {rating === 5 && 'Excellent'}
                    </Text>
                  </View>
                )}
              </View>

              {/* Feedback Section */}
              <View style={styles.feedbackSection}>
                <Text style={styles.sectionTitle}>Additional Feedback</Text>
                <Text style={styles.sectionSubtitle}>Optional • Share your thoughts</Text>

                <View style={styles.inputWrapper}>
                  <TextInput
                    style={styles.feedbackInput}
                    placeholder="Tell us what we can improve..."
                    placeholderTextColor={THEME.textMuted}
                    value={feedback}
                    onChangeText={setFeedback}
                    multiline
                    maxLength={500}
                  />
                  <Text style={styles.charCount}>{feedback.length}/500</Text>
                </View>
              </View>

              {/* Preset Tags */}
              <View style={styles.tagsSection}>
                <Text style={styles.sectionTitle}>What went well?</Text>
                <View style={styles.tagsContainer}>
                  {['Professional', 'Knowledgeable', 'Clear Communication', 'Timely Response'].map((tag) => (
                    <TouchableOpacity key={tag} style={styles.tagBtn}>
                      <MaterialCommunityIcons name="plus" size={14} color={THEME.gold[0]} />
                      <Text style={styles.tagText}>{tag}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Submit Button */}
              <TouchableOpacity
                style={[styles.submitBtn, rating === 0 && { opacity: 0.6 }]}
                onPress={handleSubmitFeedback}
                activeOpacity={0.9}
              >
                <LinearGradient colors={THEME.gold} style={styles.submitGradient}>
                  <Text style={styles.submitText}>Submit Feedback</Text>
                  <MaterialCommunityIcons name="check-circle" size={20} color={THEME.base} />
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.skipBtn}
                onPress={() => router.back()}
                activeOpacity={0.7}
              >
                <Text style={styles.skipText}>Skip for now</Text>
              </TouchableOpacity>
            </Animated.View>
          </ScrollView>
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
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { color: THEME.text, fontSize: 18, fontWeight: '800', flex: 1, textAlign: 'center' },

  scrollContent: { paddingHorizontal: 20, paddingVertical: 20, paddingBottom: 40 },
  feedbackCard: {
    backgroundColor: 'rgba(18, 26, 36, 0.5)',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(244, 215, 139, 0.15)',
  },

  attorneySection: { marginBottom: 28 },
  attorneyHeader: { flexDirection: 'row', alignItems: 'center' },
  avatarWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#1A2536',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: THEME.gold[0],
  },
  avatarTxt: { color: THEME.text, fontWeight: '900', fontSize: 16 },
  attorneyInfo: { marginLeft: 14, flex: 1 },
  attorneyName: { color: THEME.text, fontSize: 15, fontWeight: '800' },
  consultationTime: { color: THEME.textMuted, fontSize: 12, marginTop: 2 },

  ratingSection: { marginBottom: 28 },
  sectionTitle: { color: THEME.text, fontSize: 16, fontWeight: '900', marginBottom: 4 },
  sectionSubtitle: { color: THEME.textMuted, fontSize: 12, marginBottom: 16 },

  starsContainer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 14 },
  starBtn: { marginHorizontal: 6, padding: 4 },
  ratingLabel: { alignItems: 'center', marginTop: 8 },
  ratingText: {
    color: THEME.gold[0],
    fontSize: 14,
    fontWeight: '800',
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: 'rgba(244, 215, 139, 0.12)',
    borderRadius: 8,
  },

  feedbackSection: { marginBottom: 24 },
  inputWrapper: { position: 'relative' },
  feedbackInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 40,
    color: THEME.text,
    fontSize: 14,
    borderWidth: 1,
    borderColor: 'rgba(244, 215, 139, 0.18)',
    textAlignVertical: 'top',
  },
  charCount: {
    position: 'absolute',
    bottom: 12,
    right: 16,
    color: THEME.textMuted,
    fontSize: 10,
    fontWeight: '600',
  },

  tagsSection: { marginBottom: 28 },
  tagsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tagBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(244, 215, 139, 0.08)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: 'rgba(244, 215, 139, 0.2)',
  },
  tagText: { color: THEME.text, fontSize: 12, fontWeight: '700', marginLeft: 6 },

  submitBtn: { borderRadius: 16, overflow: 'hidden', marginBottom: 12 },
  submitGradient: {
    flexDirection: 'row',
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  submitText: { color: THEME.base, fontSize: 16, fontWeight: '900' },

  skipBtn: { paddingVertical: 12, alignItems: 'center' },
  skipText: { color: THEME.gold[0], fontSize: 14, fontWeight: '700' },

  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  successCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(74, 222, 128, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 2,
    borderColor: 'rgba(74, 222, 128, 0.3)',
  },
  successTitle: {
    color: THEME.text,
    fontSize: 28,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 8,
  },
  successMsg: {
    color: THEME.textMuted,
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
});
