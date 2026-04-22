import type { SavedCase, ClinicalFeatures, PredictionResult, PhenotypeResult, SHAPExplanation, FeatureImportance } from './types';

const STORAGE_KEY = 'sepsispred_saved_cases';

// Generate unique ID
export function generateId(): string {
  return `case_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Generate patient ID
export function generatePatientId(): string {
  return `P${String(Math.floor(Math.random() * 100000)).padStart(6, '0')}`;
}

// Get all saved cases from localStorage
export function getSavedCases(): SavedCase[] {
  if (typeof window === 'undefined') return [];
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

// Save a new case
export function saveCase(
  features: ClinicalFeatures,
  prediction: PredictionResult,
  phenotype: PhenotypeResult,
  shapExplanation: SHAPExplanation,
  featureImportance: FeatureImportance[],
  notes?: string
): SavedCase {
  const newCase: SavedCase = {
    id: generateId(),
    timestamp: new Date().toISOString(),
    patientId: generatePatientId(),
    features,
    prediction,
    phenotype,
    shapExplanation,
    featureImportance,
    notes,
  };

  const cases = getSavedCases();
  cases.unshift(newCase); // Add to beginning
  
  // Keep only last 100 cases
  const trimmedCases = cases.slice(0, 100);
  
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmedCases));
  }
  
  return newCase;
}

// Delete a case
export function deleteCase(id: string): void {
  const cases = getSavedCases();
  const filtered = cases.filter(c => c.id !== id);
  
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  }
}

// Update case notes
export function updateCaseNotes(id: string, notes: string): void {
  const cases = getSavedCases();
  const caseIndex = cases.findIndex(c => c.id === id);
  
  if (caseIndex !== -1) {
    cases[caseIndex].notes = notes;
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cases));
    }
  }
}

// Get a single case by ID
export function getCaseById(id: string): SavedCase | undefined {
  const cases = getSavedCases();
  return cases.find(c => c.id === id);
}

// Clear all cases
export function clearAllCases(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(STORAGE_KEY);
  }
}

// Get statistics from saved cases
export function getCaseStatistics(): {
  total: number;
  sepsisPositive: number;
  sepsisNegative: number;
  phenotypeDistribution: Record<string, number>;
  riskDistribution: Record<string, number>;
} {
  const cases = getSavedCases();
  
  const stats = {
    total: cases.length,
    sepsisPositive: 0,
    sepsisNegative: 0,
    phenotypeDistribution: {} as Record<string, number>,
    riskDistribution: {} as Record<string, number>,
  };

  for (const c of cases) {
    if (c.prediction.prediction === 1) {
      stats.sepsisPositive++;
    } else {
      stats.sepsisNegative++;
    }

    const phenotype = c.phenotype.phenotypeName;
    stats.phenotypeDistribution[phenotype] = (stats.phenotypeDistribution[phenotype] || 0) + 1;

    const risk = c.prediction.riskLevel;
    stats.riskDistribution[risk] = (stats.riskDistribution[risk] || 0) + 1;
  }

  return stats;
}
