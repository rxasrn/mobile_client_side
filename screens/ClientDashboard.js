import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Image,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Chatbot from './Chatbot';

const { width } = Dimensions.get('window');
const AnimatedScrollView = Animated.createAnimatedComponent(ScrollView);

const THEME = {
  base: '#04070B',
  plasmaA: '#1A2536',
  plasmaB: '#121A26',
  plasmaGold: 'rgba(212, 175, 55, 0.05)',
  card: 'rgba(18, 26, 36, 0.7)',
  text: '#F5F1E8',
  textMuted: 'rgba(245, 241, 232, 0.72)',
  textSoft: 'rgba(245, 241, 232, 0.52)',
  gold: ['#F4D78B', '#D7B14A', '#8C6212'],
};

function SidebarItem({ icon, label, onPress }) {
  return (
    <TouchableOpacity style={styles.sidebarItem} activeOpacity={0.85} onPress={onPress}>
      <LinearGradient colors={['#2A394B', '#121A25']} style={styles.sidebarItemIcon}>
        <MaterialCommunityIcons name={icon} size={18} color={THEME.gold[1]} />
      </LinearGradient>
      <Text style={styles.sidebarItemLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

function KineticCard({ title, subtitle, icon, index, onPress }) {
  const entryProgress = useRef(new Animated.Value(0)).current;
  const floatProgress = useRef(new Animated.Value(0)).current;
  const sweepProgress = useRef(new Animated.Value(0)).current;
  const ringProgress = useRef(new Animated.Value(0)).current;
  const pressScale = useRef(new Animated.Value(1)).current;
  const pressGlow = useRef(new Animated.Value(0)).current;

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
        Animated.timing(floatProgress, {
          toValue: 1,
          duration: 3400 + index * 700,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(floatProgress, {
          toValue: 0,
          duration: 3400 + index * 700,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(sweepProgress, {
          toValue: 1,
          duration: 5000,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(sweepProgress, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.timing(ringProgress, {
        toValue: 1,
        duration: 12000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, [entryProgress, floatProgress, index, ringProgress, sweepProgress]);

  const rotateX = entryProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ['30deg', '0deg'],
  });
  const entryScale = entryProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.8, 1],
  });
  const opacity = entryProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });
  const floatY = floatProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -8],
  });
  const sweepX = sweepProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [-width * 1.2, width * 1.2],
  });
  const ringRotate = ringProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const onPressIn = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    Animated.parallel([
      Animated.spring(pressScale, {
        toValue: 0.96,
        useNativeDriver: true,
        friction: 7,
        tension: 130,
      }),
      Animated.timing(pressGlow, {
        toValue: 1,
        duration: 120,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const onPressOut = () => {
    Animated.parallel([
      Animated.spring(pressScale, {
        toValue: 1,
        useNativeDriver: true,
        friction: 7,
        tension: 120,
      }),
      Animated.timing(pressGlow, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start();
  };

  return (
    <Animated.View
      style={[
        styles.cardRoot,
        {
          opacity,
          transform: [
            { perspective: 1100 },
            { rotateX },
            { translateY: floatY },
            { scale: Animated.multiply(entryScale, pressScale) },
          ],
        },
      ]}>
      <View style={styles.cardAuraGold} />
      <View style={styles.cardAuraIndigo} />

      <LinearGradient
        colors={['rgba(244, 215, 139, 0.30)', 'rgba(255, 255, 255, 0.02)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.cardGradientBorder}>
        <TouchableOpacity
          activeOpacity={0.95}
          style={styles.cardBody}
          onPress={onPress}
          onPressIn={onPressIn}
          onPressOut={onPressOut}>
          <LinearGradient
            colors={['rgba(244, 215, 139, 0.26)', 'rgba(244, 215, 139, 0.02)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.topCapGlow}
          />

          <Animated.View
            pointerEvents="none"
            style={[
              styles.pressBrightness,
              {
                opacity: pressGlow.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, 0.22],
                }),
              },
            ]}
          />

          <Animated.View pointerEvents="none" style={[styles.sweepLayer, { transform: [{ translateX: sweepX }] }]}>
            <LinearGradient
              colors={['transparent', 'rgba(255, 255, 255, 0.14)', 'transparent']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>

          <View style={styles.cardRow}>
            <View style={styles.doubleDiamondWrap}>
              <Animated.View style={[styles.outerDiamondRing, { transform: [{ rotate: ringRotate }] }]} />
              <LinearGradient colors={THEME.gold} style={styles.innerDiamond}>
                <View style={styles.innerDiamondIconFix}>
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
        </TouchableOpacity>
      </LinearGradient>
    </Animated.View>
  );
}

export default function App() {
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [chatbotVisible, setChatbotVisible] = useState(false);
  const router = useRouter();
  const scrollY = useRef(new Animated.Value(0)).current;
  const sidebarProgress = useRef(new Animated.Value(0)).current;

  const orb1 = useRef(new Animated.Value(0)).current;
  const orb2 = useRef(new Animated.Value(0)).current;
  const orb3 = useRef(new Animated.Value(0)).current;

  const heroOpacity = useRef(new Animated.Value(0)).current;
  const heroY = useRef(new Animated.Value(20)).current;
  const sectionOpacity = useRef(new Animated.Value(0)).current;
  const sectionY = useRef(new Animated.Value(16)).current;

  const fabPulse = useRef(new Animated.Value(0)).current;
  const fabFloat = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(heroOpacity, {
        toValue: 1,
        duration: 620,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(heroY, {
        toValue: 0,
        duration: 620,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(sectionOpacity, {
        toValue: 1,
        duration: 640,
        delay: 180,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(sectionY, {
        toValue: 0,
        duration: 640,
        delay: 180,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(orb1, { toValue: 1, duration: 22000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(orb1, { toValue: 0, duration: 22000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(orb2, { toValue: 1, duration: 42000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(orb2, { toValue: 0, duration: 42000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(orb3, { toValue: 1, duration: 58000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(orb3, { toValue: 0, duration: 58000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(fabPulse, { toValue: 1, duration: 2000, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(fabPulse, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(fabFloat, { toValue: 1, duration: 2400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(fabFloat, { toValue: 0, duration: 2400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();
  }, [fabFloat, fabPulse, heroOpacity, heroY, orb1, orb2, orb3, sectionOpacity, sectionY]);

  const navY = scrollY.interpolate({ inputRange: [0, 100], outputRange: [0, -6], extrapolate: 'clamp' });
  const heroParallax = scrollY.interpolate({ inputRange: [0, 220], outputRange: [0, -18], extrapolate: 'clamp' });

  const orb1X = orb1.interpolate({ inputRange: [0, 1], outputRange: [-40, 80] });
  const orb1Y = orb1.interpolate({ inputRange: [0, 1], outputRange: [10, -35] });
  const orb2X = orb2.interpolate({ inputRange: [0, 1], outputRange: [45, -50] });
  const orb2Y = orb2.interpolate({ inputRange: [0, 1], outputRange: [-20, 36] });
  const orb3X = orb3.interpolate({ inputRange: [0, 1], outputRange: [-30, 44] });
  const orb3Y = orb3.interpolate({ inputRange: [0, 1], outputRange: [24, -28] });

  const pulseScale = fabPulse.interpolate({ inputRange: [0, 1], outputRange: [0.75, 1.8] });
  const pulseOpacity = fabPulse.interpolate({ inputRange: [0, 1], outputRange: [0.38, 0] });
  const fabLift = fabFloat.interpolate({ inputRange: [0, 1], outputRange: [0, -5] });

  const openSidebar = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setSidebarVisible(true);
    Animated.timing(sidebarProgress, {
      toValue: 1,
      duration: 320,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
      useNativeDriver: true,
    }).start();
  };

  const closeSidebar = () => {
    Animated.timing(sidebarProgress, {
      toValue: 0,
      duration: 260,
      easing: Easing.bezier(0.4, 0, 1, 1),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        setSidebarVisible(false);
      }
    });
  };

  const sidebarTranslateX = sidebarProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [-width * 0.82, 0],
  });
  const sidebarRotateY = sidebarProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ['-14deg', '0deg'],
  });
  const sidebarBackdropOpacity = sidebarProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.65],
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.deepSpace} pointerEvents="none">
        <Animated.View style={[styles.plasmaOrb, styles.plasmaOrbA, { transform: [{ translateX: orb1X }, { translateY: orb1Y }] }]} />
        <Animated.View style={[styles.plasmaOrb, styles.plasmaOrbB, { transform: [{ translateX: orb2X }, { translateY: orb2Y }] }]} />
        <Animated.View style={[styles.plasmaOrb, styles.plasmaOrbGold, { transform: [{ translateX: orb3X }, { translateY: orb3Y }] }]} />

        <View style={styles.noiseOverlay} />
      </View>

      <SafeAreaView style={styles.safeArea}>
        <Animated.View style={[styles.header, { transform: [{ translateY: navY }] }]}>
          <TouchableOpacity style={styles.headerButton} activeOpacity={0.9} onPress={openSidebar}>
            <Feather name="grid" size={20} color={THEME.text} />
          </TouchableOpacity>
          <View style={styles.headerRight}>
            <TouchableOpacity
              style={styles.notifyButton}
              activeOpacity={0.9}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                router.push('/notifications');
              }}
            >
              <Ionicons name="notifications-outline" size={20} color={THEME.gold[0]} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.avatarWrap}
              activeOpacity={0.9}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                router.push('/profile-settings');
              }}
            >
              <Text style={styles.avatarText}>C</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        <AnimatedScrollView
          contentContainerStyle={styles.scrollContent}
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: false })}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}>
          <Animated.View style={[styles.hero, { opacity: heroOpacity, transform: [{ translateY: Animated.add(heroY, heroParallax) }] }]}>
            <Text style={styles.heroTitle}>Welcome Back, Client</Text>
            <Text style={styles.heroSubtitle}>Manage consultations and services from your secure dashboard.</Text>
          </Animated.View>

          <KineticCard
            index={0}
            icon="calendar-check"
            title="Book New Appointment"
            subtitle="Schedule a verified session with lead counsel."
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
              router.push('/book-appointment');
            }}
          />
          <KineticCard
            index={1}
            icon="shield-check-outline"
            title="Request Notarial Services"
            subtitle="Legally binding digital authentication services."
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
              router.push('/notarial-services');
            }}
          />

          <View style={styles.historyHeader}>
            <Text style={styles.historyTitle}>Activity Log</Text>
            <View style={styles.historyLine} />
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
                router.push('/notarial-services');
              }}
          </View>

          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="dots-hexagon" size={40} color="rgba(255,255,255,0.2)" />
            <Text style={styles.emptyTitle}>Empty Ledger</Text>
            <Text style={styles.emptySubtitle}>Initialize a case to populate your record.</Text>
          </View>
        </AnimatedScrollView>
      </SafeAreaView>

      <Animated.View style={[styles.fabPulse, { opacity: pulseOpacity, transform: [{ scale: pulseScale }] }]} />
      <Animated.View style={[styles.fabWrap, { transform: [{ translateY: fabLift }] }]}>
        <TouchableOpacity
          activeOpacity={0.92}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
            setChatbotVisible(true);
          }}
        >
          <LinearGradient colors={['#2A394B', '#121A25']} style={styles.fabButton}>
            <MaterialCommunityIcons name="comment-text-multiple" size={26} color={THEME.gold[1]} />
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>

      <Modal
        transparent
        visible={chatbotVisible}
        animationType="fade"
        onRequestClose={() => setChatbotVisible(false)}
      >
        <Chatbot onBack={() => setChatbotVisible(false)} />
      </Modal>

      <Modal transparent visible={sidebarVisible} animationType="none" onRequestClose={closeSidebar}>
        <View style={styles.sidebarOverlay}>
          <Animated.View style={[styles.sidebarBackdrop, { opacity: sidebarBackdropOpacity }]}>
            <Pressable style={StyleSheet.absoluteFill} onPress={closeSidebar} />
          </Animated.View>

          <Animated.View
            style={[
              styles.sidebarShell,
              {
                transform: [{ perspective: 1000 }, { translateX: sidebarTranslateX }, { rotateY: sidebarRotateY }],
              },
            ]}>
            <LinearGradient colors={['rgba(244, 215, 139, 0.26)', 'rgba(255,255,255,0.04)']} style={styles.sidebarBorder}>
              <View style={styles.sidebarPanel}>
                <View style={styles.sidebarHeader}>
                  <View style={styles.sidebarBrandWrap}>
                    <Image
                      source={require('../assets/images/logo.jpg')}
                      style={styles.sidebarBrandLogo}
                      resizeMode="cover"
                    />
                    <Text style={styles.sidebarBrandText}>BatasMo</Text>
                  </View>
                  <TouchableOpacity onPress={closeSidebar} activeOpacity={0.85}>
                    <Feather name="chevron-left" size={22} color={THEME.gold[0]} />
                  </TouchableOpacity>
                </View>

                <ScrollView style={styles.sidebarScroll} showsVerticalScrollIndicator={false}>
                  <SidebarItem icon="view-dashboard" label="Dashboard" onPress={closeSidebar} />
                  <SidebarItem
                    icon="calendar-check"
                    label="Book Appointment"
                    onPress={() => {
                      closeSidebar();
                      router.push('/book-appointment');
                    }}
                  />
                  <SidebarItem
                    icon="folder-account"
                    label="My Appointments"
                    onPress={() => {
                      closeSidebar();
                      router.push('/my-appointments');
                    }}
                  />
                  <SidebarItem
                    icon="file-certificate"
                    label="Notarial Requests"
                    onPress={() => {
                      closeSidebar();
                      router.push('/notarial-services');
                    }}
                  />
                  <SidebarItem
                    icon="bullhorn"
                    label="Announcements"
                    onPress={() => {
                      closeSidebar();
                      router.push('/notifications');
                    }}
                  />
                  <SidebarItem
                    icon="history"
                    label="Transaction History"
                    onPress={() => {
                      closeSidebar();
                      router.push('/transaction-history');
                    }}
                  />
                  <SidebarItem
                    icon="account-circle"
                    label="Profile"
                    onPress={() => {
                      closeSidebar();
                      router.push('/profile-settings');
                    }}
                  />
                </ScrollView>

                <View style={styles.sidebarFooter}>
                  <SidebarItem icon="door-open" label="Logout" onPress={closeSidebar} />
                </View>
              </View>
            </LinearGradient>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.base,
  },
  deepSpace: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: THEME.base,
  },
  plasmaOrb: {
    position: 'absolute',
    borderRadius: 999,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 120,
    shadowOpacity: 1,
    elevation: 0,
  },
  plasmaOrbA: {
    width: 340,
    height: 340,
    top: 90,
    left: -70,
    backgroundColor: THEME.plasmaA,
    shadowColor: THEME.plasmaA,
  },
  plasmaOrbB: {
    width: 320,
    height: 320,
    top: 280,
    right: -90,
    backgroundColor: THEME.plasmaB,
    shadowColor: THEME.plasmaB,
  },
  plasmaOrbGold: {
    width: 280,
    height: 280,
    bottom: 130,
    left: width * 0.2,
    backgroundColor: THEME.plasmaGold,
    shadowColor: 'rgba(212, 175, 55, 0.18)',
  },
  noiseOverlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.02,
    backgroundColor: '#FFFFFF',
  },

  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  headerButton: {
    width: 46,
    height: 46,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(244, 215, 139, 0.22)',
    backgroundColor: 'rgba(18, 26, 36, 0.48)',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  notifyButton: {
    marginRight: 14,
  },
  avatarWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1.5,
    borderColor: THEME.gold[1],
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(33, 44, 60, 0.9)',
  },
  avatarText: {
    color: THEME.gold[1],
    fontWeight: '700',
  },

  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 160,
  },
  hero: {
    marginBottom: 18,
  },
  heroTitle: {
    color: THEME.text,
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '900',
  },
  heroSubtitle: {
    marginTop: 10,
    color: THEME.textMuted,
    fontSize: 14,
    lineHeight: 21,
  },
  sectionLabel: {
    marginBottom: 12,
    color: 'rgba(245, 241, 232, 0.86)',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },

  cardRoot: {
    marginBottom: 18,
  },
  cardAuraGold: {
    position: 'absolute',
    top: 12,
    left: 16,
    right: 16,
    bottom: 8,
    borderRadius: 30,
    shadowColor: 'rgba(212, 175, 55, 0.45)',
    shadowOpacity: 0.26,
    shadowRadius: 26,
    shadowOffset: { width: 0, height: 10 },
  },
  cardAuraIndigo: {
    position: 'absolute',
    top: 16,
    left: 24,
    right: 24,
    bottom: 4,
    borderRadius: 30,
    shadowColor: 'rgba(55, 83, 132, 0.55)',
    shadowOpacity: 0.2,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
  },
  cardGradientBorder: {
    borderRadius: 30,
    padding: 1.5,
  },
  cardBody: {
    borderRadius: 28,
    backgroundColor: THEME.card,
    minHeight: 170,
    paddingHorizontal: 22,
    paddingVertical: 20,
    overflow: 'hidden',
    justifyContent: 'space-between',
  },
  topCapGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
  },
  pressBrightness: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#FFFFFF',
  },
  sweepLayer: {
    position: 'absolute',
    top: -20,
    bottom: -20,
    width: 110,
    transform: [{ skewX: '-18deg' }],
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  doubleDiamondWrap: {
    width: 64,
    height: 64,
    justifyContent: 'center',
    alignItems: 'center',
  },
  outerDiamondRing: {
    position: 'absolute',
    width: 58,
    height: 58,
    borderRadius: 14,
    borderWidth: 1.2,
    borderColor: 'rgba(244, 215, 139, 0.30)',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    transform: [{ rotate: '45deg' }],
  },
  innerDiamond: {
    width: 46,
    height: 46,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    transform: [{ rotate: '45deg' }],
  },
  innerDiamondIconFix: {
    transform: [{ rotate: '-45deg' }],
  },
  cardTextWrap: {
    marginLeft: 15,
    flex: 1,
  },
  cardTitle: {
    color: THEME.text,
    fontSize: 21,
    fontWeight: '800',
  },
  cardSubtitle: {
    color: THEME.textMuted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(244, 215, 139, 0.10)',
    paddingTop: 14,
  },
  proceedText: {
    color: THEME.gold[1],
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.5,
  },

  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 20,
  },
  historyTitle: {
    color: THEME.textSoft,
    fontSize: 14,
    fontWeight: '700',
  },
  historyLine: {
    flex: 1,
    height: 1,
    marginHorizontal: 15,
    backgroundColor: 'rgba(244, 215, 139, 0.10)',
  },
  historyAction: {
    color: THEME.gold[1],
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  emptyState: {
    borderRadius: 30,
    paddingVertical: 42,
    alignItems: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(244, 215, 139, 0.10)',
    backgroundColor: 'rgba(18, 26, 36, 0.62)',
  },
  emptyTitle: {
    marginTop: 10,
    color: THEME.text,
    fontSize: 16,
    fontWeight: '700',
  },
  emptySubtitle: {
    marginTop: 5,
    color: THEME.textSoft,
    fontSize: 13,
  },

  fabPulse: {
    position: 'absolute',
    width: 82,
    height: 82,
    borderRadius: 41,
    right: 24,
    bottom: 34,
    borderWidth: 1,
    borderColor: 'rgba(244, 215, 139, 0.45)',
    backgroundColor: 'rgba(212, 175, 55, 0.10)',
  },
  fabWrap: {
    position: 'absolute',
    right: 30,
    bottom: 40,
    borderRadius: 28,
    shadowColor: 'rgba(212, 175, 55, 0.45)',
    shadowOpacity: 0.4,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 18,
  },
  fabButton: {
    width: 70,
    height: 70,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(244, 215, 139, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  sidebarOverlay: {
    flex: 1,
    justifyContent: 'center',
  },
  sidebarBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(4, 7, 11, 0.30)',
  },
  sidebarShell: {
    width: width * 0.78,
    height: '90%',
    marginLeft: 12,
    borderRadius: 32,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.22,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  sidebarBorder: {
    flex: 1,
    padding: 1.5,
  },
  sidebarPanel: {
    flex: 1,
    borderRadius: 30,
    padding: 18,
    backgroundColor: 'rgba(18, 26, 36, 0.92)',
  },
  sidebarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sidebarBrandWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sidebarBrandLogo: {
    width: 26,
    height: 26,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: 'rgba(244, 215, 139, 0.35)',
  },
  sidebarBrandText: {
    marginLeft: 8,
    color: THEME.text,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  sidebarScroll: {
    flex: 1,
  },
  sidebarItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
  },
  sidebarItemIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(244, 215, 139, 0.24)',
  },
  sidebarItemLabel: {
    marginLeft: 12,
    color: THEME.textMuted,
    fontSize: 15,
    fontWeight: '600',
  },
  sidebarFooter: {
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(244, 215, 139, 0.14)',
    paddingTop: 8,
  },
});
