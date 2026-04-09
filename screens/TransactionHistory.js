import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Animated,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

const THEME = {
  base: '#04070B',
  plasmaA: '#1A2536',
  plasmaB: '#121A26',
  card: 'rgba(18, 26, 36, 0.9)',
  text: '#F5F1E8',
  textMuted: 'rgba(245, 241, 232, 0.5)',
  gold: ['#F4D78B', '#D7B14A', '#8C6212'],
  glassBorder: 'rgba(244, 215, 139, 0.22)',
  success: '#4ADE80',
  error: '#F87171'
};

const TRANSACTIONS = [
  {
    id: 'TX-9921',
    title: 'Legal Consultation',
    service: 'Angelica Parawan',
    amount: '-₱2,500.00',
    date: 'April 09, 2026',
    status: 'COMPLETED',
    icon: 'shield-account-outline'
  },
  {
    id: 'TX-9918',
    title: 'Notarial Request',
    service: 'Affidavit of Loss',
    amount: '-₱500.00',
    date: 'April 08, 2026',
    status: 'COMPLETED',
    icon: 'file-certificate-outline'
  },
  {
    id: 'TX-9750',
    title: 'Consultation Fee',
    service: 'Atty. Allen Anarna',
    amount: '-₱3,000.00',
    date: 'April 02, 2026',
    status: 'PENDING',
    icon: 'gavel'
  }
];

export default function TransactionHistory({ onBack }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* BRANDED BACKGROUND */}
      <View style={styles.deepSpace} pointerEvents="none">
        <View style={[styles.plasmaOrb, { top: -50, right: -50, backgroundColor: THEME.plasmaA }]} />
        <View style={[styles.plasmaOrb, { bottom: -100, left: -50, backgroundColor: THEME.plasmaB }]} />
      </View>

      <SafeAreaView style={styles.safeArea}>
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <Feather name="chevron-left" size={24} color={THEME.gold[1]} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Transaction Ledger</Text>
          <View style={styles.headerSpacer} />
        </View>

        <Animated.ScrollView 
          style={{ flex: 1, opacity: fadeAnim }}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.sectionTitle}>Recent Activity</Text>

          {/* TRANSACTION LIST */}
          {TRANSACTIONS.map((tx, index) => (
            <TouchableOpacity 
              key={tx.id} 
              activeOpacity={0.8}
              onPress={() => Haptics.selectionAsync()}
            >
              <View style={styles.txRow}>
                <View style={styles.txIconFrame}>
                  <MaterialCommunityIcons name={tx.icon} size={22} color={THEME.gold[0]} />
                </View>
                
                <View style={styles.txMainInfo}>
                  <Text style={styles.txTitle}>{tx.title}</Text>
                  <Text style={styles.txService}>{tx.service}</Text>
                </View>

                <View style={styles.txRightSide}>
                  <Text style={[
                    styles.txAmount, 
                    tx.amount.includes('+') ? { color: THEME.success } : { color: THEME.text }
                  ]}>
                    {tx.amount}
                  </Text>
                  <Text style={styles.txDate}>{tx.date}</Text>
                </View>
              </View>
              <View style={styles.txDivider} />
            </TouchableOpacity>
          ))}
        </Animated.ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.base },
  deepSpace: { ...StyleSheet.absoluteFillObject },
  plasmaOrb: { position: 'absolute', width: 400, height: 400, borderRadius: 200, opacity: 0.1 },
  safeArea: { flex: 1 },
  
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: 24, 
    paddingVertical: 15 
  },
  headerTitle: { color: THEME.text, fontSize: 18, fontWeight: '900', letterSpacing: 1 },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  headerSpacer: { width: 40, height: 40 },

  scrollContent: { padding: 24 },

  sectionTitle: { color: THEME.text, fontSize: 14, fontWeight: '900', letterSpacing: 1, marginBottom: 20, textTransform: 'uppercase', opacity: 0.7 },

  /* TRANSACTION ROW */
  txRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 18 },
  txIconFrame: { width: 48, height: 48, borderRadius: 16, backgroundColor: 'rgba(244, 215, 139, 0.08)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(244, 215, 139, 0.15)' },
  txMainInfo: { flex: 1, marginLeft: 16 },
  txTitle: { color: THEME.text, fontSize: 15, fontWeight: '800' },
  txService: { color: THEME.textMuted, fontSize: 12, marginTop: 4 },
  
  txRightSide: { alignItems: 'flex-end' },
  txAmount: { fontSize: 15, fontWeight: '900' },
  txDate: { color: THEME.textMuted, fontSize: 10, marginTop: 6 },
  txDivider: { height: 1, backgroundColor: 'rgba(255,255,255,0.05)', width: '80%', alignSelf: 'flex-end' },
});