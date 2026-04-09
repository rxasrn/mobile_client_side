import React, { useMemo, useState } from 'react';
import {
  Alert,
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
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';

const THEME = {
  base: '#04070B',
  panel: 'rgba(18, 26, 36, 0.92)',
  panelSoft: 'rgba(255,255,255,0.04)',
  border: 'rgba(244, 215, 139, 0.18)',
  text: '#F5F1E8',
  textMuted: 'rgba(245, 241, 232, 0.72)',
  gold: '#F4D78B',
  goldSoft: 'rgba(244, 215, 139, 0.12)',
  blue: '#8FB8FF',
  blueSoft: 'rgba(143, 184, 255, 0.10)',
  success: '#4ADE80',
  successSoft: 'rgba(74, 222, 128, 0.10)',
};

const PAYMENT_AMOUNT = 4000;

export default function NotarialRequestStatus({ onBack }) {
  const router = useRouter();
  const [activeFlow, setActiveFlow] = useState('form');
  const [formView, setFormView] = useState('request');
  const [documentType, setDocumentType] = useState('Affidavit of Loss');
  const [selectedUpload, setSelectedUpload] = useState('Click to upload your document');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredDateValue, setPreferredDateValue] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [notes, setNotes] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [idUpload, setIdUpload] = useState('');
  const [faceScanned, setFaceScanned] = useState(false);

  const documentOptions = useMemo(
    () => ['Affidavit of Loss', 'Special Power of Attorney', 'Deed of Sale', 'Affidavit of Support'],
    []
  );

  const trigger = (feedback) => {
    Haptics.impactAsync(feedback).catch(() => {});
  };

  const handleBackPress = () => {
    if (activeFlow === 'form') {
      if (typeof onBack === 'function') {
        onBack();
        return;
      }

      if (typeof router.canGoBack === 'function' && router.canGoBack()) {
        router.back();
        return;
      }

      router.replace('/');
    } else {
      setActiveFlow('form');
    }
  };

  const formatDate = (date) => {
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const handleDateChange = (event, selectedDate) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }

    if (event?.type === 'dismissed' || !selectedDate) {
      return;
    }

    setPreferredDateValue(selectedDate);
    setPreferredDate(formatDate(selectedDate));
  };

  const handleProceedToPayment = () => {
    if (!preferredDate.trim()) {
      Alert.alert('Preferred date required', 'Please select your preferred date before proceeding.');
      return;
    }

    trigger(Haptics.ImpactFeedbackStyle.Medium);
    setActiveFlow('idVerification');
  };

  const handleProceedToFaceVerification = () => {
    if (!idUpload) {
      Alert.alert('ID required', 'Please upload a valid government ID to proceed.');
      return;
    }

    trigger(Haptics.ImpactFeedbackStyle.Medium);
    setActiveFlow('faceVerification');
  };

  const handleCompleteFaceVerification = () => {
    setFaceScanned(true);
    trigger(Haptics.ImpactFeedbackStyle.Medium);

    setTimeout(() => {
      setActiveFlow('payment');
    }, 1000);
  };

  const handleProcessPayment = () => {
    setIsProcessing(true);
    trigger(Haptics.ImpactFeedbackStyle.Medium);

    setTimeout(() => {
      setIsProcessing(false);
      setActiveFlow('success');
    }, 1500);
  };

  const handleBackToDashboard = () => {
    trigger(Haptics.ImpactFeedbackStyle.Medium);
    router.replace('/');
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.deepSpace} pointerEvents="none">
        <View style={[styles.plasmaOrb, styles.orbA]} />
        <View style={[styles.plasmaOrb, styles.orbB]} />
      </View>

      <SafeAreaView style={styles.safeArea}>
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.backBtn} onPress={handleBackPress} activeOpacity={0.85}>
            <Feather name="chevron-left" size={20} color={THEME.gold} />
          </TouchableOpacity>
          <View style={styles.titleWrap}>
            <Text style={styles.headerTitle}>
              {activeFlow === 'form' ? 'Notarial Request' : activeFlow === 'payment' ? 'Payment' : 'Success'}
            </Text>
            <Text style={styles.headerSub}>
              {activeFlow === 'form' ? 'Submit your documents' : activeFlow === 'payment' ? 'Review and pay' : 'Request submitted'}
            </Text>
          </View>
        </View>

        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
          {activeFlow === 'form' && (
            <>
              <View style={styles.tabShell}>
                <TouchableOpacity
                  activeOpacity={0.9}
                  style={[styles.tabBtn, formView === 'request' && styles.tabBtnActive]}
                  onPress={() => {
                    trigger(Haptics.ImpactFeedbackStyle.Light);
                    setFormView('request');
                  }}
                >
                  <Text style={[styles.tabText, formView === 'request' && styles.tabTextActive]}>New Request</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  activeOpacity={0.9}
                  style={[styles.tabBtn, formView === 'status' && styles.tabBtnActive]}
                  onPress={() => {
                    trigger(Haptics.ImpactFeedbackStyle.Light);
                    setFormView('status');
                  }}
                >
                  <Text style={[styles.tabText, formView === 'status' && styles.tabTextActive]}>Request Status</Text>
                </TouchableOpacity>
              </View>

              {formView === 'request' ? (
                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <View style={styles.card}>
                <View style={styles.stepIndicator}>
                  <View style={[styles.stepBadge, styles.stepBadgeActive]}>
                    <Text style={styles.stepBadgeText}>1</Text>
                  </View>
                  <View style={styles.stepLine} />
                  <View style={[styles.stepBadge, styles.stepBadgeInactive]}>
                    <Text style={styles.stepBadgeText}>2</Text>
                  </View>
                  <View style={styles.stepLine} />
                  <View style={[styles.stepBadge, styles.stepBadgeInactive]}>
                    <Text style={styles.stepBadgeText}>3</Text>
                  </View>
                </View>

                <Text style={styles.label}>Type of Document</Text>
                <View style={styles.selectBox}>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.selectContent}>
                    {documentOptions.map((option) => {
                      const active = option === documentType;
                      return (
                        <TouchableOpacity
                          key={option}
                          activeOpacity={0.85}
                          style={[styles.choiceChip, active && styles.choiceChipActive]}
                          onPress={() => {
                            trigger(Haptics.ImpactFeedbackStyle.Light);
                            setDocumentType(option);
                          }}
                        >
                          <Text style={[styles.choiceText, active && styles.choiceTextActive]}>{option}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                </View>

                <Text style={styles.label}>Upload Document</Text>
                <TouchableOpacity style={styles.uploadBox} activeOpacity={0.9}>
                  <MaterialCommunityIcons name="file-upload-outline" size={32} color={THEME.gold} />
                  <Text style={styles.uploadName}>{selectedUpload}</Text>
                  <Text style={styles.uploadHint}>PDF, DOC, DOCX, JPG or PNG</Text>
                  <View style={styles.uploadCtaPill}>
                    <Feather name="upload" size={14} color={THEME.base} />
                    <Text style={styles.uploadCtaText}>Tap to choose a file</Text>
                  </View>
                </TouchableOpacity>

                <Text style={styles.label}>Preferred Date</Text>
                <TouchableOpacity
                  style={styles.dateField}
                  activeOpacity={0.9}
                  onPress={() => {
                    trigger(Haptics.ImpactFeedbackStyle.Light);
                    setShowDatePicker(true);
                  }}
                >
                  <View style={styles.dateFieldContent}>
                    <Feather name="calendar" size={18} color={THEME.gold} />
                    <Text style={[styles.dateFieldText, !preferredDate && styles.dateFieldPlaceholder]}>
                      {preferredDate || 'Select your preferred date'}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={THEME.textMuted} />
                </TouchableOpacity>

                {showDatePicker && (
                  <View style={styles.datePickerContainer}>
                    <View style={styles.datePickerShell}>
                      <DateTimePicker
                        value={preferredDateValue}
                        mode="date"
                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                        onChange={handleDateChange}
                        themeVariant="dark"
                        textColor={THEME.text}
                        accentColor={THEME.gold}
                      />
                    </View>
                    {Platform.OS === 'ios' && (
                      <TouchableOpacity
                        style={styles.datePickerDone}
                        onPress={() => setShowDatePicker(false)}
                        activeOpacity={0.85}
                      >
                        <Text style={styles.datePickerDoneText}>Done</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}

                <Text style={styles.label}>Additional Notes</Text>
                <TextInput
                  style={[styles.input, styles.notesInput]}
                  value={notes}
                  onChangeText={setNotes}
                  placeholder="Any special instructions or requirements..."
                  placeholderTextColor="rgba(245, 241, 232, 0.38)"
                  multiline
                />

                <TouchableOpacity style={styles.submitBtn} activeOpacity={0.9} onPress={handleProceedToPayment}>
                  <LinearGradient colors={['#F4D78B', '#D7B14A']} style={styles.submitGradient}>
                    <Text style={styles.submitText}>Proceed to Payment</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
                </ScrollView>
              ) : (
                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
              <View style={styles.card}>
                <Text style={styles.statusEmptyTitle}>No Requests Yet</Text>
                <Text style={styles.statusEmptySubtitle}>Your notarial requests will appear here.</Text>
                
                <View style={styles.emptyStateBox}>
                  <MaterialCommunityIcons name="file-check-outline" size={48} color={THEME.gold} />
                  <Text style={styles.emptyStateText}>Submit a new request to track your status here.</Text>
                </View>
              </View>
                </ScrollView>
              )}
            </>
          )}

          {activeFlow === 'idVerification' && (
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
              <View style={styles.card}>
                <View style={styles.stepIndicator}>
                  <View style={[styles.stepBadge, styles.stepBadgeDone]}>
                    <Ionicons name="checkmark" size={14} color={THEME.base} />
                  </View>
                  <View style={styles.stepLine} />
                  <View style={[styles.stepBadge, styles.stepBadgeActive]}>
                    <Text style={styles.stepBadgeText}>2</Text>
                  </View>
                  <View style={styles.stepLine} />
                  <View style={[styles.stepBadge, styles.stepBadgeInactive]}>
                    <Text style={styles.stepBadgeText}>3</Text>
                  </View>
                  <View style={styles.stepLine} />
                  <View style={[styles.stepBadge, styles.stepBadgeInactive]}>
                    <Text style={styles.stepBadgeText}>4</Text>
                  </View>
                </View>

                <Text style={styles.verificationTitle}>Upload ID</Text>
                <Text style={styles.verificationSubtitle}>Please upload a valid government ID</Text>

                <Text style={styles.verificationLabel}>Step 1: Identity Verification</Text>
                <Text style={styles.verificationDescription}>To process your {documentType}, we need to verify your identity. Please upload a clear photo or PDF of a valid government ID.</Text>

                <Text style={styles.label}>Valid/Government ID</Text>
                <TouchableOpacity 
                  style={[styles.idUploadBox, idUpload && { borderColor: THEME.gold }]}
                  activeOpacity={0.9}
                  onPress={() => {
                    trigger(Haptics.ImpactFeedbackStyle.Light);
                    setIdUpload('Uploaded Document');
                  }}
                >
                  {idUpload ? (
                    <>
                      <Ionicons name="document-text" size={32} color={THEME.gold} />
                      <Text style={styles.idUploadName}>{idUpload}</Text>
                      <Text style={styles.idUploadHint}>JPG, PNG, PDF (max 10MB)</Text>
                    </>
                  ) : (
                    <>
                      <Feather name="upload-cloud" size={32} color={THEME.text} />
                      <Text style={styles.idUploadPlaceholder}>Tap to upload ID</Text>
                      <Text style={styles.idUploadHint}>JPG, PNG, PDF (max 10MB)</Text>
                    </>
                  )}
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.nextBtn} 
                  activeOpacity={0.9}
                  onPress={handleProceedToFaceVerification}
                >
                  <LinearGradient colors={['#F4D78B', '#D7B14A']} style={styles.nextGradient}>
                    <Text style={styles.nextText}>Next</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </ScrollView>
          )}

          {activeFlow === 'faceVerification' && (
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
              <View style={styles.card}>
                <View style={styles.stepIndicator}>
                  <View style={[styles.stepBadge, styles.stepBadgeDone]}>
                    <Ionicons name="checkmark" size={14} color={THEME.base} />
                  </View>
                  <View style={styles.stepLine} />
                  <View style={[styles.stepBadge, styles.stepBadgeDone]}>
                    <Ionicons name="checkmark" size={14} color={THEME.base} />
                  </View>
                  <View style={styles.stepLine} />
                  <View style={[styles.stepBadge, styles.stepBadgeActive]}>
                    <Text style={styles.stepBadgeText}>3</Text>
                  </View>
                  <View style={styles.stepLine} />
                  <View style={[styles.stepBadge, styles.stepBadgeInactive]}>
                    <Text style={styles.stepBadgeText}>4</Text>
                  </View>
                </View>

                <Text style={styles.verificationTitle}>Face Verification</Text>
                <Text style={styles.verificationSubtitle}>Final verification step</Text>

                <Text style={styles.verificationLabel}>Step 2: Face Recognition</Text>
                <Text style={styles.verificationDescription}>Position your face within the frame and click Start Scan to verify your identity.</Text>

                <View style={styles.faceVerificationBox}>
                  {faceScanned ? (
                    <View style={styles.scanCompleteContainer}>
                      <Ionicons name="checkmark-circle" size={60} color={THEME.success} />
                      <Text style={styles.scanCompleteText}>Scan Complete!</Text>
                    </View>
                  ) : (
                    <TouchableOpacity 
                      style={styles.faceFrameContainer}
                      activeOpacity={0.9}
                      onPress={handleCompleteFaceVerification}
                    >
                      <View style={styles.faceFrame} />
                      <Text style={styles.faceFrameText}>Tap to start scan</Text>
                    </TouchableOpacity>
                  )}
                </View>

                <TouchableOpacity 
                  style={[styles.proceedPaymentBtn, !faceScanned && { opacity: 0.6 }]}
                  activeOpacity={0.9}
                  disabled={!faceScanned}
                  onPress={() => {
                    trigger(Haptics.ImpactFeedbackStyle.Medium);
                    setActiveFlow('payment');
                  }}
                >
                  <LinearGradient colors={['#F4D78B', '#D7B14A']} style={styles.proceedPaymentGradient}>
                    <Text style={styles.proceedPaymentText}>Proceed to Payment</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </ScrollView>
          )}

          {activeFlow === 'payment' && (
            <ScrollView contentContainerStyle={styles.scrollContentCentered} showsVerticalScrollIndicator={false}>
              <View style={styles.card}>
                <View style={styles.stepIndicator}>
                  <View style={[styles.stepBadge, styles.stepBadgeDone]}>
                    <Ionicons name="checkmark" size={14} color={THEME.base} />
                  </View>
                  <View style={styles.stepLine} />
                  <View style={[styles.stepBadge, styles.stepBadgeDone]}>
                    <Ionicons name="checkmark" size={14} color={THEME.base} />
                  </View>
                  <View style={styles.stepLine} />
                  <View style={[styles.stepBadge, styles.stepBadgeDone]}>
                    <Ionicons name="checkmark" size={14} color={THEME.base} />
                  </View>
                  <View style={styles.stepLine} />
                  <View style={[styles.stepBadge, styles.stepBadgeActive]}>
                    <Text style={styles.stepBadgeText}>4</Text>
                  </View>
                </View>

                <View style={styles.paymentSummary}>
                  <View style={styles.paymentCard}>
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>Document Type</Text>
                      <Text style={styles.summaryValue}>{documentType}</Text>
                    </View>
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>Preferred Date</Text>
                      <Text style={styles.summaryValue}>{preferredDate}</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.priceBreakdown}>
                  <View style={styles.breakdownRow}>
                    <Text style={styles.breakdownLabel}>Notarization Fee</Text>
                    <Text style={styles.breakdownValue}>₱{PAYMENT_AMOUNT.toLocaleString()}</Text>
                  </View>
                  <View style={styles.breakdownDivider} />
                  <View style={styles.breakdownRow}>
                    <Text style={styles.breakdownTotal}>Total Amount</Text>
                    <Text style={styles.breakdownTotalValue}>₱{PAYMENT_AMOUNT.toLocaleString()}</Text>
                  </View>
                </View>

                <View style={styles.securityNotice}>
                  <Ionicons name="shield-checkmark" size={20} color={THEME.success} />
                  <Text style={styles.securityText}>Your payment is 100% secure and encrypted</Text>
                </View>

                <TouchableOpacity
                  style={[styles.payBtn, isProcessing && { opacity: 0.6 }]}
                  activeOpacity={0.9}
                  onPress={handleProcessPayment}
                  disabled={isProcessing}
                >
                  <LinearGradient colors={['#F4D78B', '#D7B14A']} style={styles.payGradient}>
                    {isProcessing ? (
                      <Text style={styles.payText}>Processing...</Text>
                    ) : (
                      <>
                        <Ionicons name="wallet-outline" size={18} color={THEME.base} />
                        <Text style={styles.payText}>Pay ₱{PAYMENT_AMOUNT.toLocaleString()}</Text>
                      </>
                    )}
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity style={styles.cancelBtn} activeOpacity={0.85} onPress={() => setActiveFlow('form')}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          )}

          {activeFlow === 'success' && (
            <ScrollView contentContainerStyle={styles.scrollContentCentered} showsVerticalScrollIndicator={false}>
              <View style={styles.card}>
                <View style={styles.successContainer}>
                  <View style={styles.successCircle}>
                    <LinearGradient colors={['#4ADE80', '#22C55E']} style={styles.successGradient}>
                      <Ionicons name="checkmark" size={48} color={THEME.base} />
                    </LinearGradient>
                  </View>

                  <Text style={styles.successTitle}>Payment Successful!</Text>
                  <Text style={styles.successSubtitle}>Your notarial request has been submitted</Text>

                  <View style={styles.successDetails}>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Request ID</Text>
                      <Text style={styles.detailValue}>#NT-{Math.random().toString(36).substring(7).toUpperCase()}</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Document</Text>
                      <Text style={styles.detailValue}>{documentType}</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Appointment Date</Text>
                      <Text style={styles.detailValue}>{preferredDate}</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Amount Paid</Text>
                      <Text style={styles.detailValueGold}>₱{PAYMENT_AMOUNT.toLocaleString()}</Text>
                    </View>
                  </View>

                  <View style={styles.infoBox}>
                    <Ionicons name="information-circle-outline" size={20} color={THEME.blue} />
                    <Text style={styles.infoText}>You'll receive an email confirmation shortly with your appointment details and attorney information.</Text>
                  </View>

                  <TouchableOpacity style={styles.dashboardBtn} activeOpacity={0.9} onPress={handleBackToDashboard}>
                    <LinearGradient colors={['#F4D78B', '#D7B14A']} style={styles.dashboardGradient}>
                      <Text style={styles.dashboardText}>Back to Dashboard</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.base },
  safeArea: { flex: 1 },
  flex: { flex: 1 },
  deepSpace: { ...StyleSheet.absoluteFillObject },
  plasmaOrb: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 160,
    opacity: 0.16,
    shadowColor: '#000',
    shadowOpacity: 0.28,
    shadowRadius: 80,
  },
  orbA: { top: 60, left: -120, backgroundColor: '#1A2536' },
  orbB: { bottom: 40, right: -120, backgroundColor: '#121A26' },

  topBar: { paddingHorizontal: 24, paddingTop: 8, paddingBottom: 16 },
  backBtn: { width: 40, height: 40, alignItems: 'flex-start', justifyContent: 'center', marginBottom: 12 },
  titleWrap: { paddingRight: 10 },
  headerTitle: { color: THEME.text, fontSize: 28, fontWeight: '900', lineHeight: 34 },
  headerSub: { color: THEME.textMuted, fontSize: 14, marginTop: 3 },

  scrollContent: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 32 },
  scrollContentCentered: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 32, minHeight: '100%', justifyContent: 'center' },
  card: {
    backgroundColor: THEME.panel,
    borderRadius: 28,
    padding: 24,
    borderWidth: 1,
    borderColor: THEME.border,
    shadowColor: '#000',
    shadowOpacity: 0.26,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 14 },
  },

  stepIndicator: { flexDirection: 'row', alignItems: 'center', marginBottom: 28 },
  stepBadge: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center', backgroundColor: THEME.panelSoft, borderWidth: 1, borderColor: THEME.border },
  stepBadgeActive: { backgroundColor: THEME.gold, borderColor: THEME.gold },
  stepBadgeDone: { backgroundColor: THEME.success, borderColor: THEME.success },
  stepBadgeInactive: { backgroundColor: THEME.panelSoft },
  stepBadgeText: { color: THEME.base, fontWeight: '900', fontSize: 14 },
  stepLine: { flex: 1, height: 2, backgroundColor: THEME.border, marginHorizontal: 8 },

  label: { color: THEME.text, fontSize: 16, fontWeight: '800', marginTop: 20, marginBottom: 12 },
  selectBox: { borderWidth: 1, borderColor: THEME.border, borderRadius: 18, backgroundColor: THEME.panelSoft, overflow: 'hidden' },
  selectContent: { paddingVertical: 12, paddingHorizontal: 12 },
  choiceChip: { paddingHorizontal: 16, paddingVertical: 12, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.04)', marginRight: 10, borderWidth: 1, borderColor: 'rgba(244, 215, 139, 0.10)' },
  choiceChipActive: { backgroundColor: THEME.blueSoft, borderColor: 'rgba(143, 184, 255, 0.34)' },
  choiceText: { color: THEME.textMuted, fontSize: 14, fontWeight: '700' },
  choiceTextActive: { color: THEME.text },

  uploadBox: {
    width: '100%',
    backgroundColor: THEME.panelSoft,
    borderWidth: 1.5,
    borderColor: THEME.border,
    borderStyle: 'dashed',
    borderRadius: 22,
    padding: 24,
    alignItems: 'center',
  },
  uploadName: { color: THEME.text, fontSize: 16, fontWeight: '800', marginTop: 12, textAlign: 'center' },
  uploadHint: { color: THEME.textMuted, fontSize: 12, marginTop: 6, textAlign: 'center' },
  uploadCtaPill: { flexDirection: 'row', alignItems: 'center', marginTop: 16, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 999, backgroundColor: THEME.gold, gap: 8 },
  uploadCtaText: { color: THEME.base, fontWeight: '900', fontSize: 12 },

  dateField: {
    borderWidth: 1,
    borderColor: THEME.border,
    borderRadius: 18,
    backgroundColor: THEME.panelSoft,
    paddingHorizontal: 18,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateFieldContent: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 12 },
  dateFieldText: { color: THEME.text, fontSize: 16, fontWeight: '700', flex: 1 },
  dateFieldPlaceholder: { color: 'rgba(245, 241, 232, 0.38)', fontWeight: '600' },

  datePickerContainer: { marginTop: 14, gap: 12 },
  datePickerShell: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: THEME.border,
    backgroundColor: THEME.panelSoft,
    overflow: 'hidden',
    paddingHorizontal: 0,
    paddingVertical: 16,
    minHeight: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  datePickerDone: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    backgroundColor: THEME.gold,
    borderRadius: 14,
  },
  datePickerDoneText: { color: THEME.base, fontWeight: '900', fontSize: 16 },

  input: {
    borderWidth: 1,
    borderColor: THEME.border,
    borderRadius: 18,
    backgroundColor: THEME.panelSoft,
    color: THEME.text,
    paddingHorizontal: 18,
    paddingVertical: 16,
    fontSize: 15,
  },
  notesInput: { minHeight: 120, textAlignVertical: 'top' },

  submitBtn: { marginTop: 24, borderRadius: 18, overflow: 'hidden' },
  submitGradient: { paddingVertical: 16, alignItems: 'center' },
  submitText: { color: THEME.base, fontSize: 16, fontWeight: '900' },

  paymentSummary: { marginBottom: 24 },
  paymentCard: { backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 18, padding: 18, borderWidth: 1, borderColor: THEME.border },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  summaryLabel: { color: THEME.textMuted, fontSize: 14, fontWeight: '600' },
  summaryValue: { color: THEME.text, fontSize: 14, fontWeight: '800' },

  priceBreakdown: { backgroundColor: THEME.panelSoft, borderRadius: 18, padding: 20, borderWidth: 1, borderColor: THEME.border, marginBottom: 24 },
  breakdownRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  breakdownLabel: { color: THEME.textMuted, fontSize: 14, fontWeight: '600' },
  breakdownValue: { color: THEME.text, fontSize: 15, fontWeight: '800' },
  breakdownDivider: { height: 1, backgroundColor: THEME.border, marginVertical: 16 },
  breakdownTotal: { color: THEME.text, fontSize: 16, fontWeight: '900' },
  breakdownTotalValue: { color: THEME.gold, fontSize: 18, fontWeight: '900' },

  securityNotice: { flexDirection: 'row', alignItems: 'center', backgroundColor: THEME.successSoft, borderRadius: 16, padding: 14, marginBottom: 20, gap: 10, borderWidth: 1, borderColor: 'rgba(74, 222, 128, 0.20)' },
  securityText: { flex: 1, color: THEME.text, fontSize: 13, fontWeight: '600' },

  payBtn: { marginBottom: 12, borderRadius: 18, overflow: 'hidden' },
  payGradient: { paddingVertical: 16, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 10 },
  payText: { color: THEME.base, fontSize: 16, fontWeight: '900' },

  cancelBtn: { borderWidth: 1, borderColor: THEME.border, borderRadius: 18, paddingVertical: 14, alignItems: 'center', backgroundColor: THEME.panelSoft },
  cancelText: { color: THEME.textMuted, fontSize: 16, fontWeight: '800' },

  successContainer: { alignItems: 'center' },
  successCircle: { marginBottom: 24 },
  successGradient: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center' },
  successTitle: { color: THEME.text, fontSize: 28, fontWeight: '900', marginBottom: 8, textAlign: 'center' },
  successSubtitle: { color: THEME.textMuted, fontSize: 14, marginBottom: 28, textAlign: 'center' },

  successDetails: { width: '100%', backgroundColor: THEME.panelSoft, borderRadius: 18, padding: 20, borderWidth: 1, borderColor: THEME.border, marginBottom: 24 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 },
  detailLabel: { color: THEME.textMuted, fontSize: 13, fontWeight: '600' },
  detailValue: { color: THEME.text, fontSize: 13, fontWeight: '800' },
  detailValueGold: { color: THEME.gold, fontSize: 15, fontWeight: '900' },

  infoBox: { width: '100%', flexDirection: 'row', backgroundColor: THEME.blueSoft, borderRadius: 16, padding: 16, marginBottom: 24, gap: 12, borderWidth: 1, borderColor: 'rgba(143, 184, 255, 0.18)' },
  infoText: { flex: 1, color: THEME.text, fontSize: 13, lineHeight: 18, fontWeight: '500' },

  dashboardBtn: { width: '100%', borderRadius: 18, overflow: 'hidden' },
  dashboardGradient: { paddingVertical: 16, alignItems: 'center' },
  dashboardText: { color: THEME.base, fontSize: 16, fontWeight: '900' },

  tabShell: {
    marginHorizontal: 24,
    marginTop: 6,
    marginBottom: 16,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 20,
    padding: 5,
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: 'rgba(244, 215, 139, 0.10)',
  },
  tabBtn: { flex: 1, borderRadius: 16, paddingVertical: 15, alignItems: 'center' },
  tabBtnActive: { backgroundColor: 'rgba(18, 26, 36, 0.96)' },
  tabText: { color: 'rgba(245, 241, 232, 0.64)', fontSize: 16, fontWeight: '700' },
  tabTextActive: { color: THEME.gold },

  statusEmptyTitle: { color: THEME.text, fontSize: 24, fontWeight: '900', marginBottom: 8, textAlign: 'center' },
  statusEmptySubtitle: { color: THEME.textMuted, fontSize: 13, marginBottom: 32, textAlign: 'center' },
  emptyStateBox: { alignItems: 'center', padding: 32, backgroundColor: THEME.panelSoft, borderRadius: 20, borderWidth: 1, borderColor: THEME.border },
  emptyStateText: { color: THEME.text, fontSize: 14, fontWeight: '600', marginTop: 16, textAlign: 'center' },

  verificationTitle: { color: THEME.text, fontSize: 28, fontWeight: '900', marginBottom: 8 },
  verificationSubtitle: { color: THEME.textMuted, fontSize: 14, marginBottom: 24 },
  verificationLabel: { color: THEME.text, fontSize: 16, fontWeight: '800', marginTop: 20, marginBottom: 8 },
  verificationDescription: { color: THEME.textMuted, fontSize: 13, lineHeight: 20, marginBottom: 20 },

  idUploadBox: {
    borderWidth: 2,
    borderColor: THEME.border,
    borderStyle: 'dashed',
    borderRadius: 22,
    padding: 28,
    alignItems: 'center',
    backgroundColor: THEME.panelSoft,
    marginBottom: 24,
  },
  idUploadName: { color: THEME.text, fontSize: 15, fontWeight: '800', marginTop: 12, textAlign: 'center' },
  idUploadPlaceholder: { color: THEME.text, fontSize: 15, fontWeight: '800', marginTop: 12, textAlign: 'center' },
  idUploadHint: { color: THEME.textMuted, fontSize: 12, marginTop: 6, textAlign: 'center' },

  nextBtn: { marginTop: 12, borderRadius: 18, overflow: 'hidden' },
  nextGradient: { paddingVertical: 16, alignItems: 'center' },
  nextText: { color: THEME.base, fontSize: 16, fontWeight: '900' },

  faceVerificationBox: {
    borderWidth: 1,
    borderColor: THEME.border,
    borderRadius: 22,
    backgroundColor: THEME.panelSoft,
    padding: 20,
    marginVertical: 24,
    minHeight: 300,
    justifyContent: 'center',
    alignItems: 'center',
  },
  faceFrameContainer: {
    width: '100%',
    height: 240,
    justifyContent: 'center',
    alignItems: 'center',
  },
  faceFrame: {
    width: '100%',
    height: '100%',
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 2,
    borderColor: THEME.border,
  },
  faceFrameText: { color: THEME.textMuted, fontSize: 14, fontWeight: '600', marginTop: 16, textAlign: 'center' },
  scanCompleteContainer: { alignItems: 'center' },
  scanCompleteText: { color: THEME.success, fontSize: 20, fontWeight: '900', marginTop: 16 },

  proceedPaymentBtn: { marginTop: 12, borderRadius: 18, overflow: 'hidden' },
  proceedPaymentGradient: { paddingVertical: 16, alignItems: 'center' },
  proceedPaymentText: { color: THEME.base, fontSize: 16, fontWeight: '900' },
});
