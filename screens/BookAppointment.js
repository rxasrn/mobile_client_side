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
  TextInput,
  Easing,
  Platform,
  Modal,
  Pressable,
} from 'react-native';
import { MaterialCommunityIcons, Feather, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';

const { width, height } = Dimensions.get('window');

const THEME = {
  base: '#04070B',
  plasmaA: '#1A2536',
  plasmaB: '#121A26',
  card: 'rgba(18, 26, 36, 0.8)',
  text: '#F5F1E8',
  textMuted: 'rgba(245, 241, 232, 0.7)',
  gold: ['#F4D78B', '#D7B14A', '#8C6212'],
  glassBorder: 'rgba(244, 215, 139, 0.25)',
};

const ATTORNEYS = [
  { id: '1', name: 'Angelica Parawan', practice: 'General Practice', exp: '20 years', fee: '₱2,500.00', rating: '4.9' },
  { id: '2', name: 'Atty. Allen Kristopher Anarna', practice: 'Real Estate & Land Registration', exp: '15 years', fee: '₱3,000.00', rating: '5.0' },
];

const TIME_SLOTS = ['08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '03:00 PM', '04:00 PM', '05:00 PM', '06:00 PM'];

/* -------------------------------------------------------------------------- */
/* SHARED COMPONENTS                                                          */
/* -------------------------------------------------------------------------- */

const DoubleDiamondIcon = ({ icon, isActive }) => (
  <View style={styles.diamondWrap}>
    <View style={[styles.outerDiamond, { borderColor: isActive ? THEME.gold[0] : 'rgba(255,255,255,0.1)' }]} />
    <LinearGradient colors={isActive ? THEME.gold : ['#2A394B', '#121A25']} style={styles.innerDiamond}>
      <MaterialCommunityIcons name={icon} size={20} color={isActive ? THEME.base : THEME.gold[1]} />
    </LinearGradient>
  </View>
);

/* -------------------------------------------------------------------------- */
/* MAIN COMPONENT                                                            */
/* -------------------------------------------------------------------------- */

export default function BookingFlow() {
  const router = useRouter();
  const [step, setStep] = useState(1); // 1: List, 2: Scheduling
  const [selectedAttorney, setSelectedAttorney] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [draftDate, setDraftDate] = useState(new Date());
  
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const transitionToStep = (targetStep, attorney = null) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (attorney) setSelectedAttorney(attorney);
    
    Animated.timing(fadeAnim, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => {
      setStep(targetStep);
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    });
  };

  const openDatePicker = () => {
    setDraftDate(selectedDate);
    setShowDatePicker(true);
  };

  const confirmDate = () => {
    setSelectedDate(draftDate);
    setShowDatePicker(false);
  };

  const handleBackPress = () => {
    if (step !== 1) {
      transitionToStep(1);
      return;
    }

    if (typeof router.canGoBack === 'function' && router.canGoBack()) {
      router.back();
      return;
    }

    router.replace('/');
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* BACKGROUND PLASMA */}
      <View style={styles.deepSpace} pointerEvents="none">
        <View style={[styles.plasmaOrb, { top: 100, left: -50, backgroundColor: THEME.plasmaA }]} />
        <View style={[styles.plasmaOrb, { bottom: 50, right: -50, backgroundColor: THEME.plasmaB }]} />
      </View>

      <SafeAreaView style={styles.safeArea}>
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={handleBackPress}
          >
            <Feather name="chevron-left" size={24} color={THEME.gold[1]} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Book Appointment</Text>
        </View>

        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
          {step === 1 ? (
            <StepAttorneyList onSelect={(a) => transitionToStep(2, a)} />
          ) : (
            <StepScheduling 
              attorney={selectedAttorney} 
              selectedDate={selectedDate}
              showDatePicker={showDatePicker}
              draftDate={draftDate}
              onOpenDatePicker={openDatePicker}
              onChangeDate={setDraftDate}
              onCloseDatePicker={() => setShowDatePicker(false)}
              onConfirmDate={confirmDate}
              selectedTime={selectedTime} 
              onSelectTime={setSelectedTime} 
              onProceedPayment={() => {
                router.push('/booking-payment');
              }}
            />
          )}
        </Animated.View>

        <Modal transparent visible={showDatePicker} animationType="fade" onRequestClose={() => setShowDatePicker(false)}>
          <Pressable style={styles.dateModalBackdrop} onPress={() => setShowDatePicker(false)}>
            <Pressable style={styles.dateModalCard} onPress={() => {}}>
              <View style={styles.dateModalHeader}>
                <Text style={styles.dateModalTitle}>Select Date</Text>
                <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                  <Feather name="x" size={20} color={THEME.textMuted} />
                </TouchableOpacity>
              </View>

              <DateTimePicker
                value={draftDate}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'calendar'}
                minimumDate={new Date()}
                themeVariant="dark"
                textColor="#F5F1E8"
                onChange={(event, date) => {
                  if (Platform.OS === 'android') {
                    if (event.type === 'set' && date) {
                      setDraftDate(date);
                      setSelectedDate(date);
                    }
                    setShowDatePicker(false);
                    return;
                  }

                  if (date) {
                    setDraftDate(date);
                  }
                }}
              />

              {Platform.OS === 'ios' && (
                <View style={styles.dateModalActions}>
                  <TouchableOpacity style={styles.dateActionGhost} onPress={() => setShowDatePicker(false)}>
                    <Text style={styles.dateActionGhostText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.dateActionSolid} onPress={confirmDate}>
                    <Text style={styles.dateActionSolidText}>Done</Text>
                  </TouchableOpacity>
                </View>
              )}
            </Pressable>
          </Pressable>
        </Modal>
      </SafeAreaView>
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/* SUB-SCREENS                                                                */
/* -------------------------------------------------------------------------- */

const StepAttorneyList = ({ onSelect }) => {
  const router = useRouter();

  return (
  <ScrollView contentContainerStyle={styles.scrollContent}>
    <Text style={styles.stepTitle}>Choose your expert</Text>
    <View style={styles.filterRow}>
      {['All', 'Corporate', 'Family', 'Property'].map((f, i) => (
        <View key={f} style={[styles.filterChip, i === 0 && styles.filterChipActive]}>
          <Text style={[styles.filterText, i === 0 && styles.filterTextActive]}>{f}</Text>
        </View>
      ))}
    </View>

    {ATTORNEYS.map((attorney) => (
      <LinearGradient key={attorney.id} colors={[THEME.glassBorder, 'rgba(255,255,255,0.02)']} style={styles.cardBorder}>
        <View style={styles.cardBody}>
          <View style={styles.attorneyProfile}>
            <View style={styles.avatarGlow}>
              <View style={styles.avatarPlaceholder}>
                <Ionicons name="person" size={40} color={THEME.textSoft} />
              </View>
            </View>
            <Text style={styles.cardName}>{attorney.name} <MaterialCommunityIcons name="check-decagram" color={THEME.gold[0]} size={16} /></Text>
            <Text style={styles.cardSub}>{attorney.practice} • {attorney.exp}</Text>
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={14} color={THEME.gold[0]} />
              <Text style={styles.ratingText}>{attorney.rating}</Text>
            </View>
            <Text style={styles.feeText}>{attorney.fee}</Text>
          </View>
          
          <TouchableOpacity style={styles.primaryButton} onPress={() => onSelect(attorney)}>
            <Text style={styles.primaryButtonText}>BOOK NOW</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
              router.push({
                pathname: '/view-attorney-profile',
                params: {
                  name: attorney.name,
                  practice: attorney.practice,
                  exp: attorney.exp,
                  fee: attorney.fee,
                  rating: attorney.rating,
                },
              });
            }}
          >
            <Text style={styles.secondaryButtonText}>VIEW PROFILE</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    ))}
  </ScrollView>
  );
};

const StepScheduling = ({
  attorney,
  selectedDate,
  draftDate,
  showDatePicker,
  onOpenDatePicker,
  onChangeDate,
  onCloseDatePicker,
  onConfirmDate,
  selectedTime,
  onSelectTime,
  onProceedPayment,
}) => (
  <ScrollView contentContainerStyle={styles.scrollContent}>
    <View style={styles.summaryCard}>
      <Text style={styles.summaryLabel}>Selected Attorney</Text>
      <Text style={styles.summaryValue}>{attorney.name}</Text>
      <Text style={styles.summaryFee}>{attorney.fee}</Text>
    </View>

    <Text style={styles.sectionLabel}>Select Date</Text>
    <TouchableOpacity style={styles.datePickerStatic} activeOpacity={0.85} onPress={onOpenDatePicker}>
      <MaterialCommunityIcons name="calendar-month" size={20} color={THEME.gold[0]} />
      <Text style={styles.dateText}>
        {selectedDate.toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        })}
      </Text>
    </TouchableOpacity>

    {/* Date modal is rendered at parent level to guarantee visibility on all devices. */}

    <Text style={styles.sectionLabel}>Select Available Slot</Text>
    <View style={styles.timeGrid}>
      {TIME_SLOTS.map((time) => (
        <TouchableOpacity 
          key={time} 
          style={[styles.timeSlot, selectedTime === time && styles.timeSlotActive]}
          onPress={() => {
            Haptics.selectionAsync();
            onSelectTime(time);
          }}
        >
          <Text style={[styles.timeSlotText, selectedTime === time && styles.timeSlotTextActive]}>{time}</Text>
        </TouchableOpacity>
      ))}
    </View>

    <Text style={styles.sectionLabel}>Reason for Consultation</Text>
    <TextInput 
      style={styles.textArea} 
      placeholder="Briefly describe your legal matter..." 
      placeholderTextColor={THEME.textMuted}
      multiline
    />

    <View style={styles.infoBox}>
      <Text style={styles.infoText}>
        <Text style={{fontWeight: '900', color: THEME.gold[0]}}>Payment First: </Text>
        Consultation is only confirmed after successful payment.
      </Text>
    </View>

    <TouchableOpacity 
      style={[styles.primaryButton, {marginTop: 20, opacity: selectedTime ? 1 : 0.5}]}
      disabled={!selectedTime}
      onPress={onProceedPayment}
    >
      <Text style={styles.primaryButtonText}>PROCEED TO PAYMENT</Text>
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
    width: 300,
    height: 300,
    borderRadius: 150,
    opacity: 0.2,
    shadowRadius: 80,
    shadowOpacity: 0.3,
    shadowColor: '#000',
  },
  safeArea: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15 },
  backButton: { width: 40, height: 40, alignItems: 'flex-start', justifyContent: 'center', flex: 1 },
  headerTitle: { color: THEME.text, fontSize: 18, fontWeight: '800', flex: 2, textAlign: 'center', marginRight: '20%' },
  content: { flex: 1 },
  scrollContent: { paddingHorizontal: 24, paddingBottom: 44 },
  stepTitle: { color: THEME.text, fontSize: 30, fontWeight: '900', marginBottom: 15 },
  
  filterRow: { flexDirection: 'row', marginBottom: 25 },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.05)', marginRight: 8 },
  filterChipActive: { backgroundColor: THEME.text },
  filterText: { color: THEME.textMuted, fontSize: 13, fontWeight: '700' },
  filterTextActive: { color: THEME.base },

  cardBorder: { borderRadius: 30, padding: 1.5, marginBottom: 20 },
  cardBody: { backgroundColor: THEME.card, borderRadius: 28, padding: 25, alignItems: 'center' },
  attorneyProfile: { alignItems: 'center', marginBottom: 20 },
  avatarGlow: { width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(244, 215, 139, 0.1)', justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  avatarPlaceholder: { width: 85, height: 85, borderRadius: 42.5, backgroundColor: '#1A2536', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  cardName: { color: THEME.text, fontSize: 20, fontWeight: '800' },
  cardSub: { color: THEME.textMuted, fontSize: 13, marginTop: 4 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  ratingText: { color: THEME.gold[0], marginLeft: 4, fontWeight: '700' },
  feeText: { color: THEME.gold[0], fontSize: 22, fontWeight: '900', marginTop: 12 },

  primaryButton: { width: '100%', height: 55, borderRadius: 16, backgroundColor: THEME.base, borderWidth: 1, borderColor: THEME.gold[1], justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  primaryButtonText: { color: THEME.gold[1], fontWeight: '900', letterSpacing: 1.2 },
  secondaryButton: { width: '100%', height: 55, borderRadius: 16, borderOpacity: 0.5, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  secondaryButtonText: { color: THEME.text, fontWeight: '700' },

  summaryCard: { backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 20, padding: 20, marginBottom: 25, borderWidth: 1, borderColor: 'rgba(244,215,139,0.18)' },
  summaryLabel: { color: THEME.textMuted, fontSize: 12, textTransform: 'uppercase' },
  summaryValue: { color: THEME.text, fontSize: 18, fontWeight: '800', marginTop: 2 },
  summaryFee: { color: THEME.gold[0], fontSize: 16, fontWeight: '900', marginTop: 4 },
  
  sectionLabel: { color: THEME.text, fontSize: 16, fontWeight: '700', marginBottom: 12, marginTop: 10 },
  datePickerStatic: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)', padding: 18, borderRadius: 15, marginBottom: 25, borderWidth: 1, borderColor: 'rgba(244,215,139,0.16)' },
  dateText: { color: THEME.text, fontSize: 15, marginLeft: 12, fontWeight: '600' },

  timeGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  timeSlot: { width: '31%', paddingVertical: 15, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.05)', alignItems: 'center', marginBottom: 12, borderWidth: 1, borderColor: 'transparent' },
  timeSlotActive: { backgroundColor: THEME.base, borderColor: THEME.gold[1] },
  timeSlotText: { color: THEME.textMuted, fontWeight: '700', fontSize: 13 },
  timeSlotTextActive: { color: THEME.gold[0] },

  textArea: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 15, padding: 15, color: THEME.text, height: 100, textAlignVertical: 'top', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  infoBox: { backgroundColor: 'rgba(26, 37, 54, 0.4)', padding: 15, borderRadius: 12, marginTop: 20, borderLeftWidth: 3, borderLeftColor: THEME.gold[1] },
  infoText: { color: THEME.textMuted, fontSize: 12, lineHeight: 18 },

  dateModalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(4,7,11,0.55)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  dateModalCard: {
    backgroundColor: 'rgba(18, 26, 36, 0.98)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(244,215,139,0.28)',
    padding: 14,
  },
  dateModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 6,
    marginBottom: 4,
  },
  dateModalTitle: {
    color: THEME.text,
    fontSize: 16,
    fontWeight: '800',
  },
  dateModalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 8,
    gap: 10,
  },
  dateActionGhost: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  dateActionGhostText: {
    color: THEME.textMuted,
    fontWeight: '700',
  },
  dateActionSolid: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(244,215,139,0.2)',
    borderWidth: 1,
    borderColor: THEME.gold[1],
  },
  dateActionSolidText: {
    color: THEME.gold[0],
    fontWeight: '800',
  },
});