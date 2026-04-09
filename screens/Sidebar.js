import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Image,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Modal,
  Pressable
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

const THEME = {
  base: '#04070B',
  plasmaA: '#1A2536',
  plasmaB: '#121A26',
  plasmaGold: 'rgba(212, 175, 55, 0.05)',
  card: 'rgba(18, 26, 36, 0.85)',
  text: '#F5F1E8',
  textMuted: 'rgba(245, 241, 232, 0.72)',
  textSoft: 'rgba(245, 241, 232, 0.52)',
  gold: ['#F4D78B', '#D7B14A', '#8C6212'],
  danger: '#E74C3C'
};

/* -------------------------------------------------------------------------- */
/* SIDEBAR COMPONENT                            */
/* -------------------------------------------------------------------------- */

const SidebarItem = ({ icon, label, isActive, isLogout, onPress }) => {
  const ringRotate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isActive) {
      Animated.loop(
        Animated.timing(ringRotate, {
          toValue: 1,
          duration: 8000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ).start();
    }
  }, [isActive]);

  const rotate = ringRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <TouchableOpacity 
      onPress={onPress}
      style={[styles.navItem, isActive && styles.navItemActive]} 
      activeOpacity={0.7}
    >
      <View style={styles.navIconContainer}>
        {isActive && (
          <Animated.View style={[styles.navActiveRing, { transform: [{ rotate }] }]} />
        )}
        <LinearGradient 
          colors={isLogout ? ['#E74C3C', '#962D22'] : (isActive ? THEME.gold : ['#2A394B', '#121A25'])} 
          style={styles.navIconDiamond}
        >
          <MaterialCommunityIcons 
            name={icon} 
            size={18} 
            color={isActive || isLogout ? THEME.base : THEME.gold[1]} 
          />
        </LinearGradient>
      </View>
      <Text style={[styles.navLabel, isActive && styles.navLabelActive, isLogout && { color: THEME.danger }]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};

const KineticSidebar = ({ visible, onClose }) => {
  const router = useRouter();
  const slideAnim = useRef(new Animated.Value(0)).current;
  const [isMounted, setIsMounted] = useState(visible);

  useEffect(() => {
    if (visible) {
      setIsMounted(true);
      Animated.spring(slideAnim, {
        toValue: 1,
        damping: 18,
        stiffness: 160,
        mass: 0.9,
        useNativeDriver: true,
      }).start();
      return;
    }

    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 240,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        setIsMounted(false);
      }
    });
  }, [visible]);

  const translateX = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-width * 0.8, 0],
  });

  const rotateY = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['-15deg', '0deg'],
  });

  const backdropOpacity = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  if (!isMounted) return null;

  return (
    <Modal transparent visible={isMounted} animationType="none" statusBarTranslucent>
      <View style={styles.modalOverlay}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(4,7,11,0.18)', opacity: backdropOpacity }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        </Animated.View>

        <Animated.View style={[
          styles.sidebarContainer, 
          { transform: [{ perspective: 1000 }, { translateX }, { rotateY }] }
        ]}>
          <LinearGradient
            colors={['rgba(244, 215, 139, 0.25)', 'rgba(255, 255, 255, 0.05)']}
            style={styles.sidebarGlassBorder}
          >
            <View style={styles.sidebarContent}>
              <View style={styles.sidebarHeader}>
                <View style={styles.brandWrap}>
                  <Image
                    source={require('../assets/images/logo.jpg')}
                    style={styles.brandLogo}
                    resizeMode="cover"
                  />
                  <Text style={styles.brandText}>BatasMo</Text>
                </View>
                <TouchableOpacity onPress={onClose}>
                  <Feather name="chevron-left" size={24} color={THEME.gold[0]} />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.navScroll}>
                <SidebarItem icon="view-dashboard" label="Dashboard" isActive onPress={onClose} />
                <SidebarItem
                  icon="calendar-check"
                  label="Book Appointment"
                  onPress={() => {
                    onClose();
                    router.push('/book-appointment');
                  }}
                />
                <SidebarItem icon="folder-account" label="My Appointments" />
                <SidebarItem
                  icon="file-certificate"
                  label="Notarial Requests"
                  onPress={() => {
                    onClose();
                    router.push('/notarial-services');
                  }}
                />
                <SidebarItem icon="bullhorn" label="Announcements" />
                <SidebarItem icon="history" label="Transaction History" />
                <SidebarItem icon="account-circle" label="Profile" />
              </ScrollView>

              <View style={styles.sidebarFooter}>
                <SidebarItem icon="door-open" label="Logout" isLogout />
              </View>
            </View>
          </LinearGradient>
        </Animated.View>
      </View>
    </Modal>
  );
};

/* -------------------------------------------------------------------------- */
/* EXISTING UI COMPONENTS                       */
/* -------------------------------------------------------------------------- */

function KineticCard({ title, subtitle, icon, index }) {
  const entryProgress = useRef(new Animated.Value(0)).current;
  const floatProgress = useRef(new Animated.Value(0)).current;
  const sweepProgress = useRef(new Animated.Value(0)).current;
  const ringProgress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(entryProgress, {
      toValue: 1,
      duration: 760,
      delay: 220 + index * 180,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(floatProgress, { toValue: 1, duration: 3400 + index * 700, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(floatProgress, { toValue: 0, duration: 3400 + index * 700, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.timing(ringProgress, { toValue: 1, duration: 12000, easing: Easing.linear, useNativeDriver: true })
    ).start();
  }, []);

  const rotateX = entryProgress.interpolate({ inputRange: [0, 1], outputRange: ['30deg', '0deg'] });
  const floatY = floatProgress.interpolate({ inputRange: [0, 1], outputRange: [0, -8] });
  const ringRotate = ringProgress.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <Animated.View style={[styles.cardRoot, { opacity: entryProgress, transform: [{ perspective: 1100 }, { rotateX }, { translateY: floatY }] }]}>
      <LinearGradient colors={['rgba(244, 215, 139, 0.30)', 'rgba(255, 255, 255, 0.02)']} style={styles.cardGradientBorder}>
        <View style={styles.cardBody}>
          <View style={styles.cardRow}>
            <View style={styles.doubleDiamondWrap}>
              <Animated.View style={[styles.outerDiamondRing, { transform: [{ rotate: ringRotate }] }]} />
              <LinearGradient colors={THEME.gold} style={styles.innerDiamond}>
                <View style={{ transform: [{ rotate: '-45deg' }] }}>
                  <MaterialCommunityIcons name={icon} size={24} color={THEME.base} />
                </View>
              </LinearGradient>
            </View>
            <View style={styles.cardTextWrap}>
              <Text style={styles.cardTitle}>{title}</Text>
              <Text style={styles.cardSubtitle}>{subtitle}</Text>
            </View>
          </View>
          <View style={styles.cardFooter}>
            <Text style={styles.proceedText}>PROCEED</Text>
            <Feather name="arrow-up-right" size={15} color={THEME.gold[1]} />
          </View>
        </View>
      </LinearGradient>
    </Animated.View>
  );
}

export default function App() {
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const router = useRouter();
  
  // Animation refs for background
  const orb1 = useRef(new Animated.Value(0)).current;
  const orb2 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(orb1, { toValue: 1, duration: 22000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(orb1, { toValue: 0, duration: 22000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const orb1X = orb1.interpolate({ inputRange: [0, 1], outputRange: [-40, 80] });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* BACKGROUND LAYER */}
      <View style={styles.deepSpace} pointerEvents="none">
        <Animated.View style={[styles.plasmaOrb, styles.plasmaOrbA, { transform: [{ translateX: orb1X }] }]} />
        <View style={styles.noiseOverlay} />
      </View>

      <SafeAreaView style={styles.safeArea}>
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.headerButton} 
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              setSidebarVisible(true);
            }}
          >
            <Feather name="grid" size={20} color={THEME.text} />
          </TouchableOpacity>
          <View style={styles.headerRight}>
            <Ionicons name="notifications-outline" size={20} color={THEME.gold[0]} style={{ marginRight: 15 }} />
            <View style={styles.avatarWrap}><Text style={styles.avatarText}>C</Text></View>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.hero}>
            <Text style={styles.heroTitle}>Welcome Back, Client</Text>
            <Text style={styles.heroSubtitle}>Your secure legal dashboard is active.</Text>
          </View>
          <TouchableOpacity
            activeOpacity={0.98}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
              router.push('/book-appointment');
            }}>
            <KineticCard index={0} icon="calendar-check" title="Book Appointment" subtitle="Schedule session with lead counsel." />
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.98}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
              router.push('/notarial-services');
            }}>
            <KineticCard index={1} icon="shield-check-outline" title="Notarial Services" subtitle="Digital authentication services." />
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>

      {/* SIDEBAR MODAL */}
      <KineticSidebar visible={sidebarVisible} onClose={() => setSidebarVisible(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.base },
  deepSpace: { ...StyleSheet.absoluteFillObject, backgroundColor: THEME.base },
  plasmaOrb: { position: 'absolute', borderRadius: 999, shadowRadius: 120, shadowOpacity: 1 },
  plasmaOrbA: { width: 340, height: 340, top: 90, left: -70, backgroundColor: THEME.plasmaA, shadowColor: THEME.plasmaA },
  noiseOverlay: { ...StyleSheet.absoluteFillObject, opacity: 0.02, backgroundColor: '#FFFFFF' },
  safeArea: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 24, paddingTop: 10 },
  headerButton: { width: 46, height: 46, borderRadius: 14, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(244, 215, 139, 0.22)', backgroundColor: 'rgba(18, 26, 36, 0.48)' },
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  avatarWrap: { width: 42, height: 42, borderRadius: 21, borderWidth: 1.5, borderColor: THEME.gold[1], justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(33, 44, 60, 0.9)' },
  avatarText: { color: THEME.gold[1], fontWeight: '700' },
  scrollContent: { paddingHorizontal: 24, paddingTop: 20 },
  hero: { marginBottom: 25 },
  heroTitle: { color: THEME.text, fontSize: 32, fontWeight: '900' },
  heroSubtitle: { color: THEME.textMuted, fontSize: 14, marginTop: 5 },
  
  /* SIDEBAR STYLES */
  modalOverlay: { flex: 1, justifyContent: 'center' },
  sidebarContainer: {
    width: width * 0.72,
    height: height * 0.92,
    marginLeft: 15,
    borderRadius: 35,
    overflow: 'hidden',
    elevation: 25,
    shadowColor: 'rgba(212, 175, 55, 0.22)',
    shadowOpacity: 0.22,
    shadowRadius: 26,
    shadowOffset: { width: 0, height: 10 },
  },
  sidebarGlassBorder: { flex: 1, padding: 1.5, borderRadius: 35 },
  sidebarContent: { flex: 1, backgroundColor: THEME.card, borderRadius: 33, padding: 20 },
  sidebarHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30, paddingTop: 10 },
  brandWrap: { flexDirection: 'row', alignItems: 'center' },
  brandLogo: {
    width: 30,
    height: 30,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(244, 215, 139, 0.35)',
  },
  brandText: { color: THEME.text, fontSize: 20, fontWeight: '900', marginLeft: 10, letterSpacing: -0.5 },
  navScroll: { paddingBottom: 20 },
  navItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, marginBottom: 8, borderRadius: 15, paddingHorizontal: 10 },
  navItemActive: { backgroundColor: 'rgba(244, 215, 139, 0.1)' },
  navIconContainer: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  navActiveRing: { position: 'absolute', width: 38, height: 38, borderRadius: 10, borderWidth: 1, borderColor: THEME.gold[1], borderStyle: 'dashed' },
  navIconDiamond: { width: 30, height: 30, borderRadius: 8, transform: [{ rotate: '45deg' }], justifyContent: 'center', alignItems: 'center' },
  navLabel: { color: THEME.textSoft, fontSize: 15, fontWeight: '600', marginLeft: 15 },
  navLabelActive: { color: THEME.gold[0], fontWeight: '800' },
  sidebarFooter: { borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)', paddingTop: 15 },

  /* CARD STYLES */
  cardRoot: { marginBottom: 18 },
  cardGradientBorder: { borderRadius: 30, padding: 1.5 },
  cardBody: { borderRadius: 28, backgroundColor: THEME.card, minHeight: 160, padding: 22, justifyContent: 'space-between' },
  cardRow: { flexDirection: 'row', alignItems: 'center' },
  doubleDiamondWrap: { width: 60, height: 60, justifyContent: 'center', alignItems: 'center' },
  outerDiamondRing: { position: 'absolute', width: 54, height: 54, borderRadius: 12, borderWidth: 1.2, borderColor: 'rgba(244, 215, 139, 0.3)', transform: [{ rotate: '45deg' }] },
  innerDiamond: { width: 42, height: 42, borderRadius: 10, justifyContent: 'center', alignItems: 'center', transform: [{ rotate: '45deg' }] },
  cardTextWrap: { marginLeft: 15, flex: 1 },
  cardTitle: { color: THEME.text, fontSize: 20, fontWeight: '800' },
  cardSubtitle: { color: THEME.textMuted, fontSize: 13, marginTop: 4 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)', paddingTop: 12 },
  proceedText: { color: THEME.gold[1], fontSize: 10, fontWeight: '900', letterSpacing: 1.5 }
});