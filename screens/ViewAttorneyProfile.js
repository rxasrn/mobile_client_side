import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Dimensions,
} from 'react-native';
import { MaterialCommunityIcons, Feather, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';

const { width } = Dimensions.get('window');

const THEME = {
  base: '#04070B',
  card: 'rgba(18, 26, 36, 0.9)',
  text: '#F5F1E8',
  textMuted: 'rgba(245, 241, 232, 0.5)',
  gold: ['#F4D78B', '#D7B14A', '#8C6212'],
  glassBorder: 'rgba(244, 215, 139, 0.22)',
  surface: '#0A0F17'
};

export default function AttorneyProfile({ onBack }) {
  const router = useRouter();
  const params = useLocalSearchParams();
  const attorneyName = typeof params.name === 'string' && params.name.trim() ? params.name : 'Angelica Parawan';
  const attorneyPractice = typeof params.practice === 'string' && params.practice.trim() ? params.practice : 'General Practice';
  const attorneyExp = typeof params.exp === 'string' && params.exp.trim() ? params.exp : '15 years';
  const attorneyFee = typeof params.fee === 'string' && params.fee.trim() ? params.fee : '₱2,500.00';
  const attorneyRating = typeof params.rating === 'string' && params.rating.trim() ? params.rating : '4.9';

  const handleBack = () => {
    if (typeof onBack === 'function') {
      onBack();
      return;
    }

    if (typeof router.canGoBack === 'function' && router.canGoBack()) {
      router.back();
      return;
    }

    router.replace('/book-appointment');
  };

  const stats = [
    { label: 'YEARS EXP', val: attorneyExp.replace(' years', '+') },
    { label: 'CASES', val: '500+' },
    { label: 'SUCCESS', val: '98%' },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* HEADER SECTION */}
      <View style={styles.heroHeader}>
        <LinearGradient colors={['#0F172A', THEME.base]} style={StyleSheet.absoluteFill} />
        <SafeAreaView>
          <View style={styles.navBar}>
            <TouchableOpacity onPress={handleBack} style={styles.iconCircle}>
              <Feather name="chevron-left" size={22} color={THEME.gold[1]} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconCircle}>
              <Feather name="share-2" size={20} color={THEME.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.profileIdentify}>
            <View style={styles.nameRow}>
              <Text style={styles.nameText}>{attorneyName}</Text>
              <MaterialCommunityIcons name="check-decagram" size={22} color="#4ADE80" style={{marginLeft: 8}} />
            </View>
            <Text style={styles.specialtyText}>{attorneyPractice} • {attorneyExp}</Text>
            
            <View style={styles.ratingPill}>
              <Ionicons name="star" size={14} color={THEME.gold[1]} />
              <Text style={styles.ratingText}>{attorneyRating} (128 Reviews)</Text>
            </View>
          </View>
        </SafeAreaView>
      </View>

      <ScrollView contentContainerStyle={styles.scrollBody} showsVerticalScrollIndicator={false}>
        
        {/* STATS ROW */}
        <View style={styles.statsContainer}>
          {stats.map((item, i) => (
            <View key={i} style={styles.statCard}>
              <Text style={styles.statVal}>{item.val}</Text>
              <Text style={styles.statLabel}>{item.label}</Text>
            </View>
          ))}
        </View>

        {/* BIOGRAPHY */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Biography</Text>
          <Text style={styles.bioText}>
            {attorneyName} is a distinguished {attorneyPractice} attorney with over {attorneyExp} of experience in facilitating complex legal matters and navigating high-stakes regulatory landscapes.
          </Text>
          <View style={styles.chipRow}>
            {['Mergers & Acquisitions', 'Contract Law', 'IP Law'].map((chip) => (
              <View key={chip} style={styles.chip}>
                <Text style={styles.chipText}>{chip}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* FEEDBACK */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Client Feedback</Text>
            <TouchableOpacity><Text style={styles.viewAll}>VIEW ALL</Text></TouchableOpacity>
          </View>

          <View style={styles.feedbackCard}>
            <View style={styles.starRow}>
              {[1,2,3,4,5].map(s => <Ionicons key={s} name="star" size={12} color={THEME.gold[0]} />)}
            </View>
            <Text style={styles.feedbackQuote}>
              "Parawan provided exceptional guidance during our acquisition. Highly professional and insightful."
            </Text>
            <View style={styles.clientRow}>
              <View style={styles.clientAvatar} />
              <View>
                <Text style={styles.clientName}>Robert T.</Text>
                <Text style={styles.clientTitle}>CEO, TechCore Inc.</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* FIXED FOOTER ACTION */}
      <View style={styles.footer}>
        <TouchableOpacity 
          activeOpacity={0.9} 
          style={styles.bookBtnWrapper}
          onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)}
        >
          <LinearGradient colors={THEME.gold} style={styles.bookBtn}>
            <Text style={styles.bookBtnText}>Book Consultation • {attorneyFee}</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.base },
  heroHeader: { paddingBottom: 30, borderBottomLeftRadius: 40, borderBottomRightRadius: 40, overflow: 'hidden' },
  navBar: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 10 },
  iconCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.05)', justifyContent: 'center', alignItems: 'center' },
  
  profileIdentify: { alignItems: 'center', marginTop: 10 },
  nameRow: { flexDirection: 'row', alignItems: 'center' },
  nameText: { color: THEME.text, fontSize: 26, fontWeight: '900' },
  specialtyText: { color: THEME.textMuted, fontSize: 14, marginTop: 4 },
  ratingPill: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(215, 177, 74, 0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, marginTop: 15, borderWidth: 1, borderColor: THEME.glassBorder },
  ratingText: { color: THEME.gold[0], fontSize: 12, fontWeight: '700', marginLeft: 6 },

  scrollBody: { paddingHorizontal: 20, paddingTop: 25 },
  
  /* STATS */
  statsContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 35 },
  statCard: { width: (width - 60) / 3, backgroundColor: THEME.surface, borderRadius: 20, paddingVertical: 20, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  statVal: { color: THEME.gold[0], fontSize: 20, fontWeight: '900' },
  statLabel: { color: THEME.textMuted, fontSize: 9, fontWeight: '800', marginTop: 5, letterSpacing: 1 },

  /* SECTIONS */
  section: { marginBottom: 35 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  sectionTitle: { color: THEME.text, fontSize: 18, fontWeight: '900', letterSpacing: 0.5, marginBottom: 15 },
  viewAll: { color: THEME.gold[1], fontSize: 11, fontWeight: '900' },
  bioText: { color: THEME.textMuted, fontSize: 15, lineHeight: 24 },
  
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 15 },
  chip: { backgroundColor: 'rgba(255,255,255,0.03)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, marginRight: 10, marginBottom: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  chipText: { color: THEME.text, fontSize: 12, fontWeight: '600' },

  /* FEEDBACK */
  feedbackCard: { backgroundColor: THEME.surface, borderRadius: 24, padding: 20, borderWidth: 1, borderColor: THEME.glassBorder },
  starRow: { flexDirection: 'row', marginBottom: 12 },
  feedbackQuote: { color: THEME.text, fontSize: 14, fontStyle: 'italic', lineHeight: 22, opacity: 0.9 },
  clientRow: { flexDirection: 'row', alignItems: 'center', marginTop: 20 },
  clientAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.1)', marginRight: 12 },
  clientName: { color: THEME.text, fontSize: 14, fontWeight: '800' },
  clientTitle: { color: THEME.textMuted, fontSize: 11 },

  /* FOOTER */
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, backgroundColor: THEME.base, paddingTop: 10 },
  bookBtnWrapper: { shadowColor: THEME.gold[1], shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20 },
  bookBtn: { height: 60, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  bookBtnText: { color: THEME.base, fontSize: 16, fontWeight: '900', letterSpacing: 1 }
});