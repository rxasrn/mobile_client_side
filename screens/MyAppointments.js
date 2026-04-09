import React, { useRef, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Animated,
  SafeAreaView,
  StatusBar,
  Dimensions,
} from 'react-native';
import { MaterialCommunityIcons, Feather, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');

const THEME = {
  base: '#04070B',
  plasmaA: '#1A2536',
  plasmaB: '#121A26',
  card: 'rgba(18, 26, 36, 0.85)',
  text: '#F5F1E8',
  textMuted: 'rgba(245, 241, 232, 0.82)',
  gold: ['#F4D78B', '#D7B14A', '#8C6212'],
  glassBorder: 'rgba(244, 215, 139, 0.22)',
  successGlow: 'rgba(74, 222, 128, 0.15)',
};

const APPOINTMENTS = [
  {
    id: '1',
    attorney: 'Angelica Parawan',
    type: 'Consultation - General Practice',
    date: 'April 10, 2026',
    time: '5:00 PM',
    reason: 'Initial discussion regarding corporate filing and trademark protection.',
    status: 'CONFIRMED',
  },
  {
    id: '2',
    attorney: 'Atty. Allen Anarna',
    type: 'Property Law Review',
    date: 'April 15, 2026',
    time: '10:00 AM',
    reason: 'Review of land title deeds and transfer tax requirements.',
    status: 'PENDING',
  }
];

export default function MyAppointments() {
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const handleBackPress = () => {
    if (typeof router.canGoBack === 'function' && router.canGoBack()) {
      router.back();
      return;
    }

    router.replace('/');
  };

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* BRANDED BACKGROUND */}
      <View style={styles.deepSpace} pointerEvents="none">
        <View style={[styles.plasmaOrb, { top: 100, left: -100, backgroundColor: THEME.plasmaA }]} />
        <View style={[styles.plasmaOrb, { bottom: 50, right: -100, backgroundColor: THEME.plasmaB }]} />
      </View>

      <SafeAreaView style={styles.safeArea}>
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleBackPress}>
            <Feather name="chevron-left" size={22} color={THEME.gold[0]} />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>My Appointments</Text>
            <Text style={styles.headerSub}>Manage your legal schedule</Text>
          </View>
        </View>

        <Animated.ScrollView 
          contentContainerStyle={styles.scrollContent}
          style={{ opacity: fadeAnim }}
        >
          {/* TIMELINE DECORATION */}
          <View style={styles.timelineTrack} />

          {APPOINTMENTS.map((item, index) => (
            <AppointmentCard
              key={item.id}
              item={item}
              index={index}
              onMessage={(attorney) => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push({
                  pathname: '/message-attorney',
                  params: { attorney },
                });
              }}
            />
          ))}
        </Animated.ScrollView>
      </SafeAreaView>
    </View>
  );
}

const AppointmentCard = ({ item, index, onMessage }) => {
  const isConfirmed = item.status === 'CONFIRMED';

  return (
    <View style={styles.cardContainer}>
      {/* TIMELINE NODE */}
      <View style={styles.timelineNode}>
        <LinearGradient colors={THEME.gold} style={styles.nodeCircle} />
      </View>

      <LinearGradient 
        colors={[THEME.glassBorder, 'rgba(255,255,255,0.03)']} 
        style={styles.cardGlass}
      >
        <View style={styles.cardInner}>
          <View style={styles.cardHeader}>
            <View>
              <Text style={styles.attorneyName}>{item.attorney}</Text>
              <Text style={styles.practiceText}>{item.type}</Text>
            </View>
            <View style={[styles.statusBadge, isConfirmed ? styles.statusConfirmed : styles.statusPending]}>
              <Text style={[styles.statusText, isConfirmed ? {color: '#4ADE80'} : {color: THEME.gold[1]}]}>
                {item.status}
              </Text>
            </View>
          </View>

          <View style={styles.dateTimeRow}>
            <View style={styles.infoTag}>
              <MaterialCommunityIcons name="calendar-blank" size={14} color={THEME.gold[1]} />
              <Text style={styles.tagText}>{item.date}</Text>
            </View>
            <View style={styles.infoTag}>
              <Feather name="clock" size={14} color={THEME.gold[1]} />
              <Text style={styles.tagText}>{item.time}</Text>
            </View>
          </View>

          <View style={styles.reasonBox}>
            <Text style={styles.reasonLabel}>MEMO / REASON</Text>
            <Text style={styles.reasonText} numberOfLines={2}>{item.reason}</Text>
          </View>

          <TouchableOpacity 
            style={styles.msgButton}
            onPress={() => onMessage(item.attorney)}
          >
            <LinearGradient 
              colors={['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.02)']} 
              style={styles.msgGradient}
            >
              <Ionicons name="chatbubble-ellipses-outline" size={18} color={THEME.text} />
              <Text style={styles.msgText}>Message Attorney</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.base },
  deepSpace: { ...StyleSheet.absoluteFillObject },
  plasmaOrb: {
    position: 'absolute',
    width: 400,
    height: 400,
    borderRadius: 200,
    opacity: 0.12,
    shadowRadius: 80,
    shadowOpacity: 0.2,
    shadowColor: '#000',
  },
  safeArea: { flex: 1 },
  
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingHorizontal: 24, 
    paddingVertical: 20 
  },
  backButton: { 
    width: 45, 
    height: 45, 
    borderRadius: 15, 
    backgroundColor: 'rgba(244, 215, 139, 0.08)', 
    justifyContent: 'center', 
    alignItems: 'center',
    marginRight: 15,
    borderWidth: 1,
    borderColor: THEME.glassBorder
  },
  headerTitle: { color: THEME.text, fontSize: 24, fontWeight: '900' },
  headerSub: { color: THEME.textMuted, fontSize: 13, marginTop: 2 },

  scrollContent: { paddingHorizontal: 24, paddingTop: 10, paddingBottom: 40 },
  
  /* TIMELINE ELEMENTS */
  timelineTrack: {
    position: 'absolute',
    left: 34,
    top: 20,
    bottom: 0,
    width: 1,
    backgroundColor: 'rgba(244, 215, 139, 0.15)',
  },
  cardContainer: {
    flexDirection: 'row',
    marginBottom: 25,
  },
  timelineNode: {
    width: 20,
    alignItems: 'center',
    paddingTop: 25,
    marginRight: 15,
  },
  nodeCircle: {
    width: 10,
    height: 10,
    borderRadius: 5,
    shadowColor: THEME.gold[0],
    shadowRadius: 5,
    shadowOpacity: 0.5,
  },

  /* CARD STYLES */
  cardGlass: { flex: 1, borderRadius: 24, padding: 1.5 },
  cardInner: { backgroundColor: THEME.card, borderRadius: 23, padding: 20 },
  
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  attorneyName: { color: THEME.text, fontSize: 17, fontWeight: '800' },
  practiceText: { color: THEME.textMuted, fontSize: 12, marginTop: 2 },
  
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, borderWidth: 1 },
  statusConfirmed: { backgroundColor: 'rgba(74, 222, 128, 0.05)', borderColor: 'rgba(74, 222, 128, 0.2)' },
  statusPending: { backgroundColor: 'rgba(244, 215, 139, 0.05)', borderColor: 'rgba(244, 215, 139, 0.2)' },
  statusText: { fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },

  dateTimeRow: { flexDirection: 'row', marginTop: 15 },
  infoTag: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: 'rgba(255,255,255,0.04)', 
    paddingHorizontal: 10, 
    paddingVertical: 6, 
    borderRadius: 10, 
    marginRight: 10 
  },
  tagText: { color: THEME.text, fontSize: 12, marginLeft: 6, fontWeight: '600' },

  reasonBox: { 
    backgroundColor: 'rgba(0,0,0,0.2)', 
    borderRadius: 15, 
    padding: 12, 
    marginTop: 15,
    borderLeftWidth: 2,
    borderLeftColor: THEME.gold[1]
  },
  reasonLabel: { color: THEME.gold[1], fontSize: 9, fontWeight: '900', letterSpacing: 1, marginBottom: 4 },
  reasonText: { color: THEME.textMuted, fontSize: 12, lineHeight: 18 },

  msgButton: { marginTop: 20, height: 50, borderRadius: 14, overflow: 'hidden' },
  msgGradient: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  msgText: { color: THEME.text, fontWeight: '700', marginLeft: 10, fontSize: 14 }
});