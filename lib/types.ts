// Clinical feature types - Full feature set from dataset
export interface ClinicalFeatures {
  HR: number;       // Heart Rate
  O2Sat: number;    // Oxygen Saturation
  Temp: number;     // Temperature
  SBP: number;      // Systolic Blood Pressure
  MAP: number;      // Mean Arterial Pressure
  DBP: number;      // Diastolic Blood Pressure
  Resp: number;     // Respiratory Rate
  Lactate: number;  // Lactate Level
  Age: number;      // Patient Age
  ICULOS: number;   // ICU Length of Stay (hours)
  Gender?: number;  // Gender (0/1)
  Glucose?: number; // Blood Glucose
  pH?: number;      // Blood pH
  WBC?: number;     // White Blood Cell count
  Creatinine?: number; // Creatinine Level
  Bilirubin_total?: number; // Bilirubin Total
  Bilirubin_direct?: number;
  BUN?: number;     // Blood Urea Nitrogen
  Calcium?: number;
  Chloride?: number;
  Potassium?: number;
  Magnesium?: number;
  Phosphate?: number;
  Hct?: number;     // Hematocrit
  Hgb?: number;     // Hemoglobin
  Platelets?: number;
  PTT?: number;     // Partial Thromboplastin Time
  Fibrinogen?: number;
  AST?: number;     // Aspartate Aminotransferase
  Alkalinephos?: number;
  TroponinI?: number;
  EtCO2?: number;   // End-tidal CO2
  BaseExcess?: number;
  HCO3?: number;    // Bicarbonate
  FiO2?: number;    // Fraction of inspired oxygen
  PaCO2?: number;   // Partial pressure of CO2
  SaO2?: number;    // Arterial oxygen saturation
  HospAdmTime?: number;
  Unit1?: number;
  Unit2?: number;
}

// Extended features from PDF extraction
export interface ExtractedPDFFeatures {
  [key: string]: number | string | undefined;
}

// Feature metadata for display
export interface FeatureInfo {
  key: keyof ClinicalFeatures;
  label: string;
  unit: string;
  min: number;
  max: number;
  normalMin: number;
  normalMax: number;
  description: string;
}

// Prediction result from model
export interface PredictionResult {
  prediction: 0 | 1;
  probability: number;
  riskLevel: 'Low' | 'Moderate' | 'High' | 'Critical';
  confidence: number;
  modelScores: {
    randomForest: number;
    xgboost: number;
    neuralNetwork: number;
    ensemble: number;
  };
}

// SHAP explanation
export interface SHAPValue {
  feature: string;
  value: number;
  shapValue: number;
  direction: 'increases' | 'decreases';
  contribution: number;
}

export interface SHAPExplanation {
  values: SHAPValue[];
  baseValue: number;
  outputValue: number;
  topFeatures: SHAPValue[];
  explanation: string;
}

// Phenotype clustering
export interface PhenotypeResult {
  clusterId: 0 | 1 | 2;
  phenotypeName: string;
  description: string;
  characteristics: string[];
  confidence: number;
  clusterCentroids: number[][];
  patientPosition: number[];
}

// Feature importance
export interface FeatureImportance {
  feature: string;
  importance: number;
  rank: number;
}

// Saved case
export interface SavedCase {
  id: string;
  timestamp: string;
  patientId: string;
  features: ClinicalFeatures;
  prediction: PredictionResult;
  phenotype: PhenotypeResult;
  shapExplanation: SHAPExplanation;
  featureImportance: FeatureImportance[];
  notes?: string;
}

// Dashboard statistics
export interface DashboardStats {
  totalPatients: number;
  sepsisPositive: number;
  sepsisNegative: number;
  avgAge: number;
  avgICUStay: number;
  phenotypeDistribution: {
    phenotype: string;
    count: number;
    percentage: number;
  }[];
  riskDistribution: {
    level: string;
    count: number;
  }[];
  vitalsTrends: {
    time: string;
    HR: number;
    MAP: number;
    Resp: number;
    O2Sat: number;
  }[];
}

// API Response types
export interface PredictResponse {
  prediction: PredictionResult;
  phenotype: PhenotypeResult;
  shap: SHAPExplanation;
  featureImportance: FeatureImportance[];
}

// Model performance metrics
export interface ModelMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  auroc: number;
  auprc: number;
  specificity: number;
}

// ROC Curve data point
export interface ROCPoint {
  fpr: number;
  tpr: number;
  threshold: number;
}

// Confusion Matrix
export interface ConfusionMatrix {
  tp: number;
  tn: number;
  fp: number;
  fn: number;
}

// Dataset statistics
export interface DatasetStats {
  totalPatients: number;
  sepsisPositive: number;
  sepsisNegative: number;
  avgAge: number;
  avgICUStay: number;
  featureMeans: Record<string, number>;
}

// Trained model results
export interface TrainedModelResults {
  randomForest: {
    metrics: ModelMetrics;
    rocCurve: ROCPoint[];
    confusionMatrix: ConfusionMatrix;
    featureImportance: { feature: string; importance: number }[];
  };
  xgboost: {
    metrics: ModelMetrics;
    rocCurve: ROCPoint[];
    confusionMatrix: ConfusionMatrix;
    featureImportance: { feature: string; importance: number }[];
  };
  datasetStats: DatasetStats;
}
