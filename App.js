import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

import { COLORS, SIZES } from './src/constants/theme';
import Header from './src/components/Header';
import UnitToggle from './src/components/UnitToggle';
import GenderSelector from './src/components/GenderSelector';
import HeightCard from './src/components/HeightCard';
import WeightCard from './src/components/WeightCard';
import AgeCard from './src/components/AgeCard';
import ResultModal from './src/components/ResultModal';
import HistoryList from './src/components/HistoryList';
import HealthGuideView from './src/components/HealthGuideView';
import BackendSettingsModal from './src/components/BackendSettingsModal';

import {
  calculateBMI,
  getBMICategory,
} from './src/utils/bmiCalculator';
import { calculateViaBackend } from './src/services/apiClient';
import {
  getBMIHistory,
  saveBMIRecord,
  deleteBMIRecord,
  clearBMIHistory,
  syncPendingRecords,
} from './src/services/storageService';

export default function App() {
  const [activeTab, setActiveTab] = useState('calculator');
  const [unitSystem, setUnitSystem] = useState('metric');
  const [gender, setGender] = useState('male');
  const [heightCm, setHeightCm] = useState(175);
  const [weightKg, setWeightKg] = useState(70);
  const [age, setAge] = useState(25);

  const [modalVisible, setModalVisible] = useState(false);
  const [backendModalVisible, setBackendModalVisible] = useState(false);
  const [calculatedBMI, setCalculatedBMI] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState(null);
  const [backendOnline, setBackendOnline] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  // Load history from backend (with local AsyncStorage fallback) on startup
  useEffect(() => {
    loadHistory();
  }, []);

  const applyStorageResult = (result) => {
    if (!result) return;
    setHistory(result.records || []);
    setStats(result.stats || null);
    setBackendOnline(Boolean(result.online));
    setPendingCount(result.pendingCount || 0);
  };

  const loadHistory = async () => {
    const result = await getBMIHistory();
    applyStorageResult(result);
  };

  // Real-time live BMI
  const liveBMI = calculateBMI(weightKg, heightCm);
  const liveCategory = getBMICategory(liveBMI);

  const handleCalculate = async () => {
    const localResult = calculateBMI(weightKg, heightCm);
    setCalculatedBMI(localResult);
    setIsSaved(false);
    setModalVisible(true);

    try {
      const remote = await calculateViaBackend({
        gender,
        heightCm,
        weightKg,
        age,
        unitSystem,
      });
      if (remote?.analysis?.bmi) {
        setCalculatedBMI(remote.analysis.bmi);
        setBackendOnline(true);
      }
    } catch {
      setBackendOnline(false);
    }
  };

  const handleSaveRecord = async () => {
    const record = {
      bmi: calculatedBMI || liveBMI,
      gender,
      heightCm,
      weightKg,
      age,
      unitSystem,
    };
    const result = await saveBMIRecord(record);
    if (result) {
      applyStorageResult(result);
      setIsSaved(true);
    }
  };

  const handleDeleteRecord = async (id) => {
    const result = await deleteBMIRecord(id);
    if (result) {
      applyStorageResult(result);
    }
  };

  const handleClearAllHistory = async () => {
    const result = await clearBMIHistory();
    applyStorageResult(result);
  };

  const handleSyncNow = async () => {
    try {
      const result = await syncPendingRecords();
      applyStorageResult(result);
    } catch {
      setBackendOnline(false);
    }
  };

  const handleSelectRecord = (record) => {
    setGender(record.gender);
    setHeightCm(record.heightCm);
    setWeightKg(record.weightKg);
    setAge(record.age);
    if (record.unitSystem) setUnitSystem(record.unitSystem);
    setCalculatedBMI(record.bmi);
    setIsSaved(true);
    setModalVisible(true);
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeContainer} edges={['top', 'left', 'right']}>
        <StatusBar style="light" />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.container}
        >
          {/* Top Header & Navigation Tabs */}
          <Header
            activeTab={activeTab}
            onTabChange={(tab) => setActiveTab(tab)}
            onOpenInfo={() => setActiveTab('guide')}
            backendOnline={backendOnline}
            onOpenBackendSettings={() => setBackendModalVisible(true)}
          />

          {/* TAB 1: CALCULATOR */}
          {activeTab === 'calculator' && (
            <ScrollView
              style={styles.scrollArea}
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {/* Unit Switcher */}
              <UnitToggle
                unitSystem={unitSystem}
                onUnitChange={(u) => setUnitSystem(u)}
              />

              {/* Gender Selector */}
              <GenderSelector
                gender={gender}
                onSelectGender={(g) => setGender(g)}
              />

              {/* Height Card */}
              <HeightCard
                heightCm={heightCm}
                onHeightChange={(h) => setHeightCm(h)}
                unitSystem={unitSystem}
              />

              {/* Weight & Age Row */}
              <View style={styles.twoColumnRow}>
                <WeightCard
                  weightKg={weightKg}
                  onWeightChange={(w) => setWeightKg(w)}
                  unitSystem={unitSystem}
                />
                <AgeCard
                  age={age}
                  onAgeChange={(a) => setAge(a)}
                />
              </View>

              {/* Live Preview Card */}
              <View style={styles.liveCard}>
                <View style={styles.liveLeft}>
                  <Text style={styles.liveLabel}>LIVE PREVIEW</Text>
                  <View style={styles.liveScoreRow}>
                    <Text style={[styles.liveScore, { color: liveCategory.color }]}>
                      {liveBMI.toFixed(1)}
                    </Text>
                    <Text style={styles.liveUnit}>kg/m²</Text>
                  </View>
                </View>
                <View style={[styles.liveBadge, { backgroundColor: liveCategory.color }]}>
                  <Text style={styles.liveBadgeText}>{liveCategory.badge}</Text>
                </View>
              </View>

              {/* Calculate CTA Button */}
              <TouchableOpacity
                style={styles.calculateBtn}
                onPress={handleCalculate}
                activeOpacity={0.85}
              >
                <Ionicons name="sparkles" size={22} color={COLORS.white} />
                <Text style={styles.calculateBtnText}>CALCULATE FULL ANALYSIS</Text>
              </TouchableOpacity>

              <View style={{ height: 40 }} />
            </ScrollView>
          )}

          {/* TAB 2: HISTORY */}
          {activeTab === 'history' && (
            <HistoryList
              history={history}
              stats={stats}
              backendOnline={backendOnline}
              pendingCount={pendingCount}
              onSyncNow={handleSyncNow}
              onDeleteRecord={handleDeleteRecord}
              onClearAll={handleClearAllHistory}
              onSelectRecord={handleSelectRecord}
              unitSystem={unitSystem}
            />
          )}

          {/* TAB 3: HEALTH GUIDE */}
          {activeTab === 'guide' && <HealthGuideView />}

          {/* Result / Analysis Modal */}
          <ResultModal
            visible={modalVisible}
            onClose={() => setModalVisible(false)}
            bmi={calculatedBMI || liveBMI}
            gender={gender}
            heightCm={heightCm}
            weightKg={weightKg}
            age={age}
            unitSystem={unitSystem}
            onSaveRecord={handleSaveRecord}
            isSaved={isSaved}
          />

          {/* Backend Connection Settings Modal */}
          <BackendSettingsModal
            visible={backendModalVisible}
            onClose={() => setBackendModalVisible(false)}
            backendOnline={backendOnline}
            pendingCount={pendingCount}
            onSyncComplete={loadHistory}
          />
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  twoColumnRow: {
    flexDirection: 'row',
    gap: 12,
    marginHorizontal: 20,
    marginTop: 14,
  },
  liveCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusLg,
    paddingHorizontal: 20,
    paddingVertical: 14,
    marginHorizontal: 20,
    marginTop: 16,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
  },
  liveLeft: {
    justifyContent: 'center',
  },
  liveLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 1.2,
    marginBottom: 2,
  },
  liveScoreRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  liveScore: {
    fontSize: SIZES.xxl,
    fontWeight: '900',
  },
  liveUnit: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  liveBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: SIZES.radiusFull,
  },
  liveBadgeText: {
    color: COLORS.white,
    fontSize: SIZES.xs,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  calculateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    marginHorizontal: 20,
    marginTop: 16,
    paddingVertical: 18,
    borderRadius: SIZES.radiusLg,
    gap: 10,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 8,
  },
  calculateBtnText: {
    color: COLORS.white,
    fontSize: SIZES.base,
    fontWeight: '800',
    letterSpacing: 1,
  },
});
