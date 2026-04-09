import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  StyleSheet,
  View,
  Text,
  Alert,
  TouchableOpacity,
  TextInput,
  ScrollView,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

const THEME = {
  base: '#04070B',
  card: 'rgba(18, 26, 36, 0.8)',
  inputBg: 'rgba(255, 255, 255, 0.03)',
  text: '#F5F1E8',
  textMuted: 'rgba(245, 241, 232, 0.5)',
  gold: ['#F4D78B', '#D7B14A', '#8C6212'],
  glassBorder: 'rgba(244, 215, 139, 0.2)',
  accentGold: '#D7B14A',
};

const DEFAULT_PROFILE = {
  fullName: 'Jensen Manalo',
  email: 'jensenmanalo23@gmail.com',
  contact: '09929870821',
  age: '21',
  address: 'Alfonso',
};

let persistedProfile = { ...DEFAULT_PROFILE };

export default function ProfileSettings({ onBack }) {
  const emailRef = useRef(null);
  const contactRef = useRef(null);
  const ageRef = useRef(null);
  const addressRef = useRef(null);

  const [formData, setFormData] = useState({ ...persistedProfile });
  const entryOpacity = useRef(new Animated.Value(0)).current;
  const entryY = useRef(new Animated.Value(16)).current;
  const avatarPulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(entryOpacity, {
        toValue: 1,
        duration: 420,
        useNativeDriver: true,
      }),
      Animated.timing(entryY, {
        toValue: 0,
        duration: 420,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(avatarPulse, {
          toValue: 1,
          duration: 1700,
          useNativeDriver: true,
        }),
        Animated.timing(avatarPulse, {
          toValue: 0,
          duration: 1700,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [avatarPulse, entryOpacity, entryY]);

  const handleSave = () => {
    persistedProfile = { ...formData };
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    Alert.alert('Saved', 'Your profile settings were saved.');
  };

  const InputField = ({
    label,
    value,
    keyName,
    multiline = false,
    inputRef,
    returnKeyType = 'next',
    onSubmitEditing,
  }) => (
    <View style={styles.inputContainer}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={styles.glassInputWrapper}>
        <TextInput
          ref={inputRef}
          style={[styles.textInput, multiline && styles.multilineInput]}
          value={value}
          onChangeText={(txt) => setFormData({ ...formData, [keyName]: txt })}
          placeholderTextColor={THEME.textMuted}
          multiline={multiline}
          keyboardAppearance="dark"
          blurOnSubmit={false}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
        />
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.deepSpace} pointerEvents="none">
        <View style={[styles.plasmaOrb, styles.orbA]} />
        <View style={[styles.plasmaOrb, styles.orbB]} />
      </View>
      <SafeAreaView style={styles.safeArea}>
        
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <Feather name="chevron-left" size={24} color={THEME.accentGold} />
          </TouchableOpacity>
        </View>

        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
          style={{ flex: 1 }}
        >
          <Animated.ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="always"
            keyboardDismissMode="none"
            style={{ opacity: entryOpacity, transform: [{ translateY: entryY }] }}
          >
            <Text style={styles.screenTitle}>Profile Settings</Text>

            {/* AVATAR SECTION */}
            <View style={styles.avatarSection}>
              <Animated.View
                style={[
                  styles.avatarAura,
                  {
                    opacity: avatarPulse.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.12, 0.3],
                    }),
                    transform: [
                      {
                        scale: avatarPulse.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.94, 1.06],
                        }),
                      },
                    ],
                  },
                ]}
              />
              <LinearGradient colors={THEME.gold} style={styles.avatarGlow}>
                <View style={styles.avatarInner}>
                  <Text style={styles.avatarInitials}>JM</Text>
                </View>
              </LinearGradient>
              <Text style={styles.profileName}>{formData.fullName}</Text>
              <Text style={styles.profileEmail}>{formData.email}</Text>
            </View>

            {/* FORM CARD */}
            <View style={styles.formCard}>
              <View style={styles.formHeader}>
                <MaterialCommunityIcons name="account-details-outline" size={20} color={THEME.accentGold} />
                <Text style={styles.formHeaderText}>Personal Information</Text>
              </View>

              <InputField
                label="Full Name"
                value={formData.fullName}
                keyName="fullName"
                onSubmitEditing={() => emailRef.current?.focus()}
              />
              <InputField
                label="Email Address"
                value={formData.email}
                keyName="email"
                inputRef={emailRef}
                onSubmitEditing={() => contactRef.current?.focus()}
              />
              <InputField
                label="Contact Number"
                value={formData.contact}
                keyName="contact"
                inputRef={contactRef}
                onSubmitEditing={() => ageRef.current?.focus()}
              />
              <InputField
                label="Age"
                value={formData.age}
                keyName="age"
                inputRef={ageRef}
                onSubmitEditing={() => addressRef.current?.focus()}
              />
              <InputField
                label="Address"
                value={formData.address}
                keyName="address"
                multiline={true}
                inputRef={addressRef}
                returnKeyType="default"
              />

              {/* ACTIONS */}
              <View style={styles.actionRow}>
                <TouchableOpacity style={styles.cancelBtn} onPress={onBack}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity activeOpacity={0.8} onPress={handleSave} style={styles.saveBtnWrapper}>
                  <LinearGradient colors={THEME.gold} style={styles.saveBtn}>
                    <Text style={styles.saveBtnText}>Save Changes</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </Animated.ScrollView>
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
    width: 320,
    height: 320,
    borderRadius: 160,
    opacity: 0.15,
  },
  orbA: { top: -50, left: -90, backgroundColor: '#1A2536' },
  orbB: { bottom: -80, right: -90, backgroundColor: '#121A26' },
  safeArea: { flex: 1 },
  header: { paddingHorizontal: 20, height: 50, justifyContent: 'center' },
  backBtn: { width: 40, height: 40, alignItems: 'flex-start', justifyContent: 'center' },
  
  scrollContent: { paddingHorizontal: 25, paddingBottom: 40 },
  screenTitle: { color: THEME.text, fontSize: 28, fontWeight: '900', marginBottom: 30 },

  /* AVATAR */
  avatarSection: { alignItems: 'center', marginBottom: 35 },
  avatarAura: {
    position: 'absolute',
    width: 126,
    height: 126,
    borderRadius: 63,
    backgroundColor: 'rgba(244, 215, 139, 0.22)',
    top: -11,
  },
  avatarGlow: { width: 104, height: 104, borderRadius: 52, padding: 3, justifyContent: 'center', alignItems: 'center' },
  avatarInner: { width: '100%', height: '100%', borderRadius: 50, backgroundColor: '#121A26', justifyContent: 'center', alignItems: 'center' },
  avatarInitials: { color: THEME.text, fontSize: 32, fontWeight: '900', letterSpacing: 1 },
  profileName: { color: THEME.text, fontSize: 20, fontWeight: '800', marginTop: 15 },
  profileEmail: { color: THEME.textMuted, fontSize: 14, marginTop: 4 },

  /* FORM CARD */
  formCard: { 
    backgroundColor: THEME.card, 
    borderRadius: 24, 
    padding: 20, 
    borderWidth: 1, 
    borderColor: THEME.glassBorder 
  },
  formHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 25 },
  formHeaderText: { color: THEME.text, fontSize: 16, fontWeight: '800', marginLeft: 10 },

  /* INPUTS */
  inputContainer: { marginBottom: 20 },
  inputLabel: { color: THEME.textMuted, fontSize: 12, fontWeight: '700', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  glassInputWrapper: {
    backgroundColor: THEME.inputBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  textInput: {
    paddingHorizontal: 15,
    paddingVertical: 12,
    color: THEME.text,
    fontSize: 15,
    fontWeight: '600',
  },
  multilineInput: {
    height: 80,
    textAlignVertical: 'top',
  },

  /* BUTTONS */
  actionRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  cancelBtn: { 
    flex: 1, 
    height: 50, 
    justifyContent: 'center', 
    alignItems: 'center', 
    borderRadius: 14, 
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.1)',
    marginRight: 10 
  },
  cancelBtnText: { color: THEME.textMuted, fontSize: 14, fontWeight: '700' },
  saveBtnWrapper: { flex: 2 },
  saveBtn: { height: 50, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  saveBtnText: { color: THEME.base, fontSize: 14, fontWeight: '900', letterSpacing: 0.5 },
});