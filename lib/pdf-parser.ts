// PDF text extraction utility
// Uses pdf.js for browser-based PDF parsing

import type { ClinicalFeatures } from './types';
import { mapPDFFeaturesToDataset, getFeatureMean } from './ml-engine';

// Common clinical parameter patterns for extraction
const CLINICAL_PATTERNS: Record<string, RegExp[]> = {
  HR: [
    /heart\s*rate[:\s]+(\d+(?:\.\d+)?)/gi,
    /HR[:\s]+(\d+(?:\.\d+)?)/gi,
    /pulse[:\s]+(\d+(?:\.\d+)?)/gi,
    /(\d+)\s*bpm/gi,
  ],
  O2Sat: [
    /O2\s*sat(?:uration)?[:\s]+(\d+(?:\.\d+)?)/gi,
    /SpO2[:\s]+(\d+(?:\.\d+)?)/gi,
    /oxygen\s*sat(?:uration)?[:\s]+(\d+(?:\.\d+)?)/gi,
    /SaO2[:\s]+(\d+(?:\.\d+)?)/gi,
  ],
  Temp: [
    /temp(?:erature)?[:\s]+(\d+(?:\.\d+)?)/gi,
    /(\d+(?:\.\d+)?)\s*[°]?[CF]/gi,
    /body\s*temp[:\s]+(\d+(?:\.\d+)?)/gi,
  ],
  SBP: [
    /systolic[:\s]+(\d+(?:\.\d+)?)/gi,
    /SBP[:\s]+(\d+(?:\.\d+)?)/gi,
    /(\d+)\/\d+\s*mmHg/gi,
    /BP[:\s]+(\d+)\/\d+/gi,
  ],
  DBP: [
    /diastolic[:\s]+(\d+(?:\.\d+)?)/gi,
    /DBP[:\s]+(\d+(?:\.\d+)?)/gi,
    /\d+\/(\d+)\s*mmHg/gi,
    /BP[:\s]+\d+\/(\d+)/gi,
  ],
  MAP: [
    /MAP[:\s]+(\d+(?:\.\d+)?)/gi,
    /mean\s*arterial[:\s]+(\d+(?:\.\d+)?)/gi,
  ],
  Resp: [
    /resp(?:iratory)?\s*rate[:\s]+(\d+(?:\.\d+)?)/gi,
    /RR[:\s]+(\d+(?:\.\d+)?)/gi,
    /respirations[:\s]+(\d+(?:\.\d+)?)/gi,
    /(\d+)\s*breaths?\/min/gi,
  ],
  Lactate: [
    /lactate[:\s]+(\d+(?:\.\d+)?)/gi,
    /serum\s*lactate[:\s]+(\d+(?:\.\d+)?)/gi,
    /lactic\s*acid[:\s]+(\d+(?:\.\d+)?)/gi,
  ],
  Age: [
    /age[:\s]+(\d+)/gi,
    /(\d+)\s*(?:years?\s*old|yo|y\.?o\.?)/gi,
    /patient\s*age[:\s]+(\d+)/gi,
  ],
  ICULOS: [
    /ICU\s*(?:LOS|length\s*of\s*stay|stay)[:\s]+(\d+)/gi,
    /ICULOS[:\s]+(\d+)/gi,
    /ICU\s*days?[:\s]+(\d+)/gi,
    /ICU\s*hours?[:\s]+(\d+)/gi,
  ],
  Glucose: [
    /glucose[:\s]+(\d+(?:\.\d+)?)/gi,
    /blood\s*sugar[:\s]+(\d+(?:\.\d+)?)/gi,
    /BG[:\s]+(\d+(?:\.\d+)?)/gi,
  ],
  WBC: [
    /WBC[:\s]+(\d+(?:\.\d+)?)/gi,
    /white\s*(?:blood\s*)?cell(?:s)?[:\s]+(\d+(?:\.\d+)?)/gi,
    /leukocytes?[:\s]+(\d+(?:\.\d+)?)/gi,
  ],
  Creatinine: [
    /creatinine[:\s]+(\d+(?:\.\d+)?)/gi,
    /Cr[:\s]+(\d+(?:\.\d+)?)/gi,
  ],
  Platelets: [
    /platelets?[:\s]+(\d+(?:\.\d+)?)/gi,
    /PLT[:\s]+(\d+(?:\.\d+)?)/gi,
    /thrombocytes?[:\s]+(\d+(?:\.\d+)?)/gi,
  ],
  BUN: [
    /BUN[:\s]+(\d+(?:\.\d+)?)/gi,
    /blood\s*urea\s*nitrogen[:\s]+(\d+(?:\.\d+)?)/gi,
  ],
  Hct: [
    /hematocrit[:\s]+(\d+(?:\.\d+)?)/gi,
    /Hct[:\s]+(\d+(?:\.\d+)?)/gi,
  ],
  Hgb: [
    /hemoglobin[:\s]+(\d+(?:\.\d+)?)/gi,
    /Hgb[:\s]+(\d+(?:\.\d+)?)/gi,
    /Hb[:\s]+(\d+(?:\.\d+)?)/gi,
  ],
};

// Extract clinical features from text
export function extractFeaturesFromText(text: string): Record<string, number> {
  const extracted: Record<string, number> = {};
  
  for (const [feature, patterns] of Object.entries(CLINICAL_PATTERNS)) {
    for (const pattern of patterns) {
      // Reset pattern state
      pattern.lastIndex = 0;
      const match = pattern.exec(text);
      if (match && match[1]) {
        const value = parseFloat(match[1]);
        if (!isNaN(value) && isValidFeatureValue(feature, value)) {
          extracted[feature] = value;
          break; // Use first valid match
        }
      }
    }
  }
  
  // Calculate MAP if not found but SBP and DBP are available
  if (!extracted.MAP && extracted.SBP && extracted.DBP) {
    extracted.MAP = Math.round((extracted.SBP + 2 * extracted.DBP) / 3 * 10) / 10;
  }
  
  return extracted;
}

// Validate feature values are within reasonable ranges
function isValidFeatureValue(feature: string, value: number): boolean {
  const ranges: Record<string, { min: number; max: number }> = {
    HR: { min: 20, max: 250 },
    O2Sat: { min: 50, max: 100 },
    Temp: { min: 30, max: 45 },
    SBP: { min: 40, max: 300 },
    DBP: { min: 20, max: 200 },
    MAP: { min: 30, max: 200 },
    Resp: { min: 4, max: 60 },
    Lactate: { min: 0, max: 30 },
    Age: { min: 0, max: 120 },
    ICULOS: { min: 0, max: 1000 },
    Glucose: { min: 20, max: 1000 },
    WBC: { min: 0, max: 100 },
    Creatinine: { min: 0, max: 30 },
    Platelets: { min: 0, max: 1500 },
    BUN: { min: 0, max: 300 },
    Hct: { min: 10, max: 70 },
    Hgb: { min: 3, max: 25 },
  };
  
  const range = ranges[feature];
  if (!range) return true;
  return value >= range.min && value <= range.max;
}

// Convert extracted features to ClinicalFeatures with defaults
export function buildFeatureVector(extractedFeatures: Record<string, number>): ClinicalFeatures {
  return mapPDFFeaturesToDataset(extractedFeatures);
}

// Parse key-value pairs from structured text (like tables)
export function parseStructuredText(text: string): Record<string, number> {
  const extracted: Record<string, number> = {};
  
  // Match patterns like "Feature: Value" or "Feature = Value"
  const kvPattern = /([A-Za-z_][A-Za-z0-9_\s]*)[:\s=]+(\d+(?:\.\d+)?)/g;
  let match;
  
  while ((match = kvPattern.exec(text)) !== null) {
    const key = match[1].trim().toLowerCase().replace(/\s+/g, '_');
    const value = parseFloat(match[2]);
    
    if (!isNaN(value)) {
      // Map to known feature names
      const featureMapping: Record<string, string> = {
        'heart_rate': 'HR',
        'oxygen_saturation': 'O2Sat',
        'temperature': 'Temp',
        'systolic_blood_pressure': 'SBP',
        'systolic_bp': 'SBP',
        'diastolic_blood_pressure': 'DBP',
        'diastolic_bp': 'DBP',
        'mean_arterial_pressure': 'MAP',
        'respiratory_rate': 'Resp',
        'serum_lactate': 'Lactate',
        'patient_age': 'Age',
        'icu_length_of_stay': 'ICULOS',
        'blood_glucose': 'Glucose',
        'white_blood_cell_count': 'WBC',
      };
      
      const mappedKey = featureMapping[key] || key.toUpperCase();
      extracted[mappedKey] = value;
    }
  }
  
  return extracted;
}

// Get list of common features between extracted data and training dataset
export function getCommonFeatures(extractedFeatures: Record<string, number>): string[] {
  const datasetFeatures = ['HR', 'O2Sat', 'Temp', 'SBP', 'MAP', 'DBP', 'Resp', 'Lactate', 'Age', 'ICULOS', 'Glucose', 'WBC', 'Creatinine', 'Platelets', 'BUN', 'Hct', 'Hgb'];
  
  return datasetFeatures.filter(f => 
    f in extractedFeatures || 
    f.toLowerCase() in extractedFeatures ||
    Object.keys(extractedFeatures).some(k => k.toLowerCase() === f.toLowerCase())
  );
}

// Summary of extraction results
export interface ExtractionResult {
  extractedFeatures: Record<string, number>;
  commonFeatures: string[];
  missingFeatures: string[];
  featureVector: ClinicalFeatures;
  extractionConfidence: number;
}

export function summarizeExtraction(extractedFeatures: Record<string, number>): ExtractionResult {
  const requiredFeatures = ['HR', 'O2Sat', 'Temp', 'SBP', 'MAP', 'DBP', 'Resp', 'Lactate', 'Age', 'ICULOS'];
  const commonFeatures = getCommonFeatures(extractedFeatures);
  const missingFeatures = requiredFeatures.filter(f => !commonFeatures.includes(f));
  const featureVector = buildFeatureVector(extractedFeatures);
  
  // Calculate confidence based on how many features were extracted
  const extractionConfidence = Math.min(1, commonFeatures.length / requiredFeatures.length);
  
  return {
    extractedFeatures,
    commonFeatures,
    missingFeatures,
    featureVector,
    extractionConfidence,
  };
}
