import type { FeatureInfo, ClinicalFeatures } from './types';

export const FEATURE_INFO: FeatureInfo[] = [
  {
    key: 'HR',
    label: 'Heart Rate',
    unit: 'bpm',
    min: 40,
    max: 200,
    normalMin: 60,
    normalMax: 100,
    description: 'Number of heartbeats per minute. Elevated in sepsis due to compensatory mechanisms.',
  },
  {
    key: 'O2Sat',
    label: 'Oxygen Saturation',
    unit: '%',
    min: 70,
    max: 100,
    normalMin: 95,
    normalMax: 100,
    description: 'Percentage of hemoglobin saturated with oxygen. Low values indicate respiratory distress.',
  },
  {
    key: 'Temp',
    label: 'Temperature',
    unit: '°C',
    min: 34,
    max: 42,
    normalMin: 36.5,
    normalMax: 37.5,
    description: 'Body temperature. Both fever (>38°C) and hypothermia (<36°C) are sepsis indicators.',
  },
  {
    key: 'SBP',
    label: 'Systolic BP',
    unit: 'mmHg',
    min: 60,
    max: 220,
    normalMin: 90,
    normalMax: 140,
    description: 'Peak arterial pressure during heart contraction. Low values suggest cardiovascular compromise.',
  },
  {
    key: 'MAP',
    label: 'Mean Arterial Pressure',
    unit: 'mmHg',
    min: 40,
    max: 160,
    normalMin: 70,
    normalMax: 105,
    description: 'Average arterial pressure. MAP <65 mmHg is a key sepsis criterion.',
  },
  {
    key: 'DBP',
    label: 'Diastolic BP',
    unit: 'mmHg',
    min: 30,
    max: 140,
    normalMin: 60,
    normalMax: 90,
    description: 'Minimum arterial pressure during heart relaxation.',
  },
  {
    key: 'Resp',
    label: 'Respiratory Rate',
    unit: '/min',
    min: 6,
    max: 50,
    normalMin: 12,
    normalMax: 20,
    description: 'Breaths per minute. Elevated respiratory rate (>22) is a qSOFA criterion.',
  },
  {
    key: 'Lactate',
    label: 'Lactate',
    unit: 'mmol/L',
    min: 0.3,
    max: 20,
    normalMin: 0.5,
    normalMax: 2.0,
    description: 'Marker of tissue hypoperfusion. Lactate >2 mmol/L indicates septic shock.',
  },
  {
    key: 'Age',
    label: 'Age',
    unit: 'years',
    min: 18,
    max: 100,
    normalMin: 0,
    normalMax: 100,
    description: 'Patient age. Elderly patients have higher sepsis risk and mortality.',
  },
  {
    key: 'ICULOS',
    label: 'ICU Length of Stay',
    unit: 'hours',
    min: 1,
    max: 500,
    normalMin: 0,
    normalMax: 48,
    description: 'Hours since ICU admission. Longer stays may indicate disease progression.',
  },
];

export const DEFAULT_FEATURES: ClinicalFeatures = {
  HR: 85,
  O2Sat: 97,
  Temp: 37.0,
  SBP: 120,
  MAP: 80,
  DBP: 60,
  Resp: 18,
  Lactate: 1.2,
  Age: 55,
  ICULOS: 24,
};

export const RISK_COLORS = {
  Low: {
    bg: 'bg-emerald-500/20',
    border: 'border-emerald-500/50',
    text: 'text-emerald-400',
    glow: 'shadow-emerald-500/20',
  },
  Moderate: {
    bg: 'bg-amber-500/20',
    border: 'border-amber-500/50',
    text: 'text-amber-400',
    glow: 'shadow-amber-500/20',
  },
  High: {
    bg: 'bg-orange-500/20',
    border: 'border-orange-500/50',
    text: 'text-orange-400',
    glow: 'shadow-orange-500/20',
  },
  Critical: {
    bg: 'bg-red-500/20',
    border: 'border-red-500/50',
    text: 'text-red-400',
    glow: 'shadow-red-500/20',
  },
};

export const PHENOTYPE_COLORS = {
  0: {
    name: 'Hemodynamic Instability',
    color: '#f59e0b',
    bgClass: 'bg-amber-500/20',
    textClass: 'text-amber-400',
  },
  1: {
    name: 'Mild Inflammatory',
    color: '#10b981',
    bgClass: 'bg-emerald-500/20',
    textClass: 'text-emerald-400',
  },
  2: {
    name: 'Hyperlactataemic Shock',
    color: '#ef4444',
    bgClass: 'bg-red-500/20',
    textClass: 'text-red-400',
  },
};

export function getFeatureStatus(key: keyof ClinicalFeatures, value: number): 'low' | 'normal' | 'high' {
  const info = FEATURE_INFO.find(f => f.key === key);
  if (!info) return 'normal';
  
  if (value < info.normalMin) return 'low';
  if (value > info.normalMax) return 'high';
  return 'normal';
}

export function getStatusColor(status: 'low' | 'normal' | 'high'): string {
  switch (status) {
    case 'low': return 'text-blue-400';
    case 'high': return 'text-red-400';
    default: return 'text-emerald-400';
  }
}
