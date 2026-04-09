import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Animated,
  Dimensions,
  SafeAreaView,
  StatusBar,
  Easing,
} from 'react-native';
import { MaterialCommunityIcons, Feather, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';

const { width, height } = Dimensions.get('window');

const THEME = {
  base: '#04070B',
  plasmaA: '#1A2536',
  plasmaB: '#121A26',
  card: 'rgba(18, 26, 36, 0.9)',
  text: '#F5F1E8',
  textMuted: 'rgba(245, 241, 232, 0.82)',
  gold: ['#F4D78B', '#D7B14A', '#8C6212'],
  glassBorder: 'rgba(244, 215, 139, 0.25)',
  success: '#4ADE80'
};

export default function PaymentFlow() {
  const router = useRouter();
  const [currentScreen, setCurrentScreen] = useState('PAYMENT'); // PAYMENT, SUCCESS, TRANSCRIPT
  const [pin, setPin] = useState('');
  
  // Animation Values
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const successScale = useRef(new Animated.Value(0)).current;

  const navigate = (screen) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Animated.timing(fadeAnim, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => {
      setCurrentScreen(screen);
      if (screen === 'SUCCESS') {
        successScale.setValue(0);
        Animated.spring(successScale, { toValue: 1, friction: 4, useNativeDriver: true }).start();
      }
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    });
  };

  const handleKeyPress = (val) => {
    if (pin.length < 4) {
      Haptics.selectionAsync();
      setPin(prev => prev + val);
    }
  };

  const handleBackspace = () => {
    Haptics.selectionAsync();
    setPin(prev => prev.slice(0, -1));
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* BRANDED BACKGROUND */}
      <View style={styles.deepSpace} pointerEvents="none">
        <View style={[styles.plasmaOrb, { top: -50, right: -50, backgroundColor: THEME.plasmaA }]} />
        <View style={[styles.plasmaOrb, { bottom: -100, left: -50, backgroundColor: THEME.plasmaB }]} />
      </View>

      <SafeAreaView style={styles.safeArea}>
        <Animated.View style={[styles.mainWrapper, { opacity: fadeAnim }]}>
          {currentScreen === 'PAYMENT' && (
            <PaymentPortal 
              pin={pin} 
              onPress={handleKeyPress} 
              onBack={handleBackspace} 
              onCancel={() => router.replace('/book-appointment')}
              onConfirm={() => navigate('SUCCESS')} 
            />
          )}
          {currentScreen === 'SUCCESS' && (
            <SuccessView 
              scale={successScale} 
              onDashboard={() => router.replace('/')} 
            />
          )}
          {currentScreen === 'TRANSCRIPT' && (
            <TranscriptView onBack={() => navigate('SUCCESS')} onDashboard={() => router.replace('/')} />
          )}
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/* SCREEN: PAYMENT PORTAL                                                     */
/* -------------------------------------------------------------------------- */

const PaymentPortal = ({ pin, onPress, onBack, onConfirm, onCancel }) => (
  <ScrollView style={styles.screenContent} contentContainerStyle={styles.screenContentScroll} showsVerticalScrollIndicator={false}>
    <TouchableOpacity style={styles.backLink} onPress={onCancel}>
      <Feather name="chevron-left" size={20} color={THEME.gold[1]} />
    </TouchableOpacity>

    <View style={styles.paymentHeader}>
      <Text style={styles.headerLabel}>TOTAL AMOUNT</Text>
      <Text style={styles.mainAmount}>₱2,500.00</Text>
    </View>

    <LinearGradient colors={[THEME.glassBorder, 'rgba(255,255,255,0.02)']} style={styles.vaultCard}>
      <View style={styles.vaultInner}>
        <View style={styles.gcashBranding}>
          <View style={styles.gcashIcon}><Ionicons name="phone-portrait" size={20} color="#007DFF" /></View>
          <Text style={styles.gcashText}>GCash Security</Text>
        </View>
        
        <Text style={styles.pinInstruction}>Enter 4-digit PIN to authorize</Text>
        
        <View style={styles.pinContainer}>
          {[1, 2, 3, 4].map((i) => (
            <View key={i} style={[styles.pinSlot, pin.length >= i && styles.pinSlotActive]}>
              {pin.length >= i && <View style={styles.pinDot} />}
            </View>
          ))}
        </View>
      </View>
    </LinearGradient>

    <View style={styles.keypad}>
      {[
        { type: 'num', value: '1' },
        { type: 'num', value: '2' },
        { type: 'num', value: '3' },
        { type: 'num', value: '4' },
        { type: 'num', value: '5' },
        { type: 'num', value: '6' },
        { type: 'num', value: '7' },
        { type: 'num', value: '8' },
        { type: 'num', value: '9' },
        { type: 'spacer', value: 'spacer' },
        { type: 'num', value: '0' },
        { type: 'back', value: 'back' },
      ].map((key, i) => {
        if (key.type === 'spacer') {
          return <View key={i} style={styles.keySpacer} />;
        }

        return (
          <TouchableOpacity
            key={i}
            style={styles.key}
            onPress={() => (key.type === 'back' ? onBack() : onPress(key.value))}>
            {key.type === 'back' ? (
              <Feather name="delete" size={24} color={THEME.textMuted} />
            ) : (
              <Text style={styles.keyText}>{key.value}</Text>
            )}
          </TouchableOpacity>
        );
      })}
    </View>

    <TouchableOpacity 
      style={[styles.payButton, { opacity: pin.length === 4 ? 1 : 0.4 }]} 
      disabled={pin.length !== 4}
      onPress={onConfirm}
    >
      <LinearGradient colors={THEME.gold} style={styles.payButtonGradient} start={{x:0, y:0}} end={{x:1, y:0}}>
        <Text style={styles.payButtonText}>AUTHORIZE PAYMENT</Text>
      </LinearGradient>
    </TouchableOpacity>
  </ScrollView>
);

/* -------------------------------------------------------------------------- */
/* SCREEN: SUCCESS VIEW                                                       */
/* -------------------------------------------------------------------------- */

const SuccessView = ({ scale, onDashboard }) => (
  <ScrollView
    contentContainerStyle={styles.screenContentCenter}
    showsVerticalScrollIndicator={false}
    bounces={false}>
    <Animated.View style={[styles.successCircle, { transform: [{ scale }] }]}>
      <Ionicons name="checkmark" size={60} color={THEME.base} />
    </Animated.View>
    
    <Text style={styles.successTitle}>Payment Successful</Text>
    <View style={styles.statusBadge}><Text style={styles.statusBadgeText}>COMPLETED</Text></View>
    
    <View style={styles.amountDisplayCard}>
      <Text style={styles.amountDisplayLabel}>AMOUNT PAID</Text>
      <Text style={styles.amountDisplayValue}>₱2,500.00</Text>
    </View>

    <Text style={styles.confText}>A digital receipt has been encrypted and sent to your email.</Text>

    <View style={styles.buttonGroup}>
      <TouchableOpacity style={styles.primaryButton} onPress={onDashboard}>
        <Text style={styles.primaryButtonText}>BACK TO DASHBOARD</Text>
      </TouchableOpacity>
    </View>
  </ScrollView>
);

/* -------------------------------------------------------------------------- */
/* SCREEN: TRANSCRIPT VIEW                                                    */
/* -------------------------------------------------------------------------- */

const TranscriptView = ({ onBack, onDashboard }) => (
  <ScrollView style={styles.screenContent} contentContainerStyle={styles.screenContentScroll} showsVerticalScrollIndicator={false}>
    <TouchableOpacity style={styles.backLink} onPress={onBack}>
      <Feather name="chevron-left" size={20} color={THEME.gold[1]} />
    </TouchableOpacity>

    <Text style={styles.transcriptTitle}>Payment Transcript</Text>
    
    <View style={styles.transcriptList}>
      {[
        { label: 'Status', val: 'Completed', color: THEME.success },
        { label: 'Transaction ID', val: 'BTMS-919286-625' },
        { label: 'Amount', val: '₱2,500.00' },
        { label: 'Service', val: 'Legal Consultation' },
        { label: 'Reference', val: 'Appointment #7721' }
      ].map((item, i) => (
        <View key={i} style={styles.transcriptItem}>
          <Text style={styles.transcriptLabel}>{item.label}</Text>
          <Text style={[styles.transcriptValue, item.color && { color: item.color }]}>{item.val}</Text>
        </View>
      ))}
    </View>

    <TouchableOpacity style={styles.payButton} onPress={onDashboard}>
      <View style={styles.darkButton}><Text style={styles.darkButtonText}>BACK TO DASHBOARD</Text></View>
    </TouchableOpacity>
  </ScrollView>
);

/* -------------------------------------------------------------------------- */
/* STYLES                                                                     */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.base },
  deepSpace: { ...StyleSheet.absoluteFillObject },
  plasmaOrb: {
    position: 'absolute',
    width: 400,
    height: 400,
    borderRadius: 200,
    opacity: 0.15,
    shadowRadius: 100,
    shadowOpacity: 0.25,
    shadowColor: '#000',
  },
  safeArea: { flex: 1 },
  mainWrapper: { flex: 1 },
  screenContent: { flex: 1, paddingHorizontal: 30, paddingTop: 20 },
  screenContentScroll: { paddingBottom: 34 },
  screenContentCenter: { flexGrow: 1, paddingHorizontal: 30, alignItems: 'center', justifyContent: 'center', paddingVertical: 26 },

  /* PAYMENT HEADER */
  paymentHeader: { alignItems: 'center', marginBottom: 20 },
  headerLabel: { color: THEME.textMuted, fontSize: 12, letterSpacing: 2, fontWeight: '800' },
  mainAmount: { color: THEME.text, fontSize: 38, fontWeight: '900', marginTop: 10 },

  /* VAULT CARD */
  vaultCard: { borderRadius: 30, padding: 1.5, marginBottom: 24 },
  vaultInner: { backgroundColor: THEME.card, borderRadius: 28, padding: 25, alignItems: 'center' },
  gcashBranding: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  gcashIcon: { width: 32, height: 32, borderRadius: 8, backgroundColor: 'rgba(126, 168, 216, 0.20)', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  gcashText: { color: '#9ABBE0', fontWeight: '800', fontSize: 15 },
  pinInstruction: { color: 'rgba(245, 241, 232, 0.86)', fontSize: 13, marginBottom: 20 },
  pinContainer: { flexDirection: 'row', width: '80%', justifyContent: 'space-between' },
  pinSlot: { width: 45, height: 55, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.03)', borderBottomWidth: 2, borderBottomColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', alignItems: 'center' },
  pinSlotActive: { borderBottomColor: THEME.gold[0] },
  pinDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: THEME.gold[0], shadowColor: THEME.gold[0], shadowRadius: 10, shadowOpacity: 0.8 },

  /* KEYPAD */
  keypad: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 22 },
  key: { width: '31%', height: 58, justifyContent: 'center', alignItems: 'center', marginBottom: 10, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.03)' },
  keySpacer: { width: '31%', height: 58, marginBottom: 10 },
  keyText: { color: THEME.text, fontSize: 24, fontWeight: '600' },

  /* BUTTONS */
  payButton: { width: '100%', height: 60, borderRadius: 18, overflow: 'hidden' },
  payButtonGradient: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  payButtonText: { color: THEME.base, fontWeight: '900', letterSpacing: 1.5, fontSize: 14 },
  darkButton: { flex: 1, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: THEME.gold[1], justifyContent: 'center', alignItems: 'center', borderRadius: 18 },
  darkButtonText: { color: THEME.text, fontWeight: '900', letterSpacing: 1.2, fontSize: 14 },

  /* SUCCESS VIEW */
  successCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: THEME.gold[0], justifyContent: 'center', alignItems: 'center', marginBottom: 25, shadowColor: THEME.gold[0], shadowRadius: 30, shadowOpacity: 0.4 },
  successTitle: { color: THEME.text, fontSize: 28, fontWeight: '900' },
  statusBadge: { backgroundColor: 'rgba(74, 222, 128, 0.1)', paddingHorizontal: 15, paddingVertical: 6, borderRadius: 20, marginTop: 15, borderWidth: 1, borderColor: 'rgba(74, 222, 128, 0.2)' },
  statusBadgeText: { color: THEME.success, fontWeight: '800', fontSize: 10, letterSpacing: 1 },
  amountDisplayCard: { backgroundColor: 'rgba(255,255,255,0.03)', width: '100%', padding: 25, borderRadius: 25, marginVertical: 30, alignItems: 'center' },
  amountDisplayLabel: { color: 'rgba(245, 241, 232, 0.78)', fontSize: 11, letterSpacing: 1.5 },
  amountDisplayValue: { color: THEME.text, fontSize: 32, fontWeight: '900', marginTop: 8 },
  confText: { color: THEME.textMuted, textAlign: 'center', paddingHorizontal: 20, fontSize: 13, lineHeight: 20 },
  buttonGroup: { width: '100%', marginTop: 34 },
  ghostButton: { width: '100%', height: 55, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)', justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  ghostButtonText: { color: THEME.text, fontWeight: '700' },
  primaryButton: { width: '100%', height: 55, borderRadius: 18, backgroundColor: THEME.gold[0], justifyContent: 'center', alignItems: 'center' },
  primaryButtonText: { color: THEME.base, fontWeight: '800' },

  /* TRANSCRIPT */
  backLink: { width: 40, height: 40, alignItems: 'flex-start', justifyContent: 'center', marginBottom: 30 },
  transcriptTitle: { color: THEME.text, fontSize: 30, fontWeight: '900', marginBottom: 24 },
  transcriptList: { marginBottom: 40 },
  transcriptItem: { paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  transcriptLabel: { color: 'rgba(245, 241, 232, 0.82)', fontSize: 14 },
  transcriptValue: { color: THEME.text, fontWeight: '700', fontSize: 15 }
});