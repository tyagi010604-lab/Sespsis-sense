'use client';

import { useState, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Activity,
  Brain,
  Save,
  RotateCcw,
  FileUp,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  TrendingDown,
  Upload,
  FileText,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { predict, calculateSHAP, assignPhenotype, getFeatureImportance } from '@/lib/ml-engine';
import { FEATURE_INFO, DEFAULT_FEATURES, RISK_COLORS, PHENOTYPE_COLORS, getFeatureStatus, getStatusColor } from '@/lib/features';
import { saveCase } from '@/lib/saved-cases';
import { extractFeaturesFromText, summarizeExtraction, type ExtractionResult } from '@/lib/pdf-parser';
import type { ClinicalFeatures, PredictionResult, SHAPExplanation, PhenotypeResult, FeatureImportance } from '@/lib/types';
import { SHAPWaterfall } from '@/components/charts/shap-waterfall';
import { FeatureImportanceChart } from '@/components/charts/feature-importance';
import { PhenotypeCluster } from '@/components/charts/phenotype-cluster';

export default function PredictPage() {
  const [features, setFeatures] = useState<ClinicalFeatures>(DEFAULT_FEATURES);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [shapValues, setShapValues] = useState<SHAPExplanation | null>(null);
  const [phenotype, setPhenotype] = useState<PhenotypeResult | null>(null);
  const [importance, setImportance] = useState<FeatureImportance[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [extractionResult, setExtractionResult] = useState<ExtractionResult | null>(null);
  const [isPdfProcessing, setIsPdfProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFeatureChange = (key: keyof ClinicalFeatures, value: string) => {
    const numValue = parseFloat(value);
    if (!isNaN(numValue)) {
      setFeatures((prev) => ({ ...prev, [key]: numValue }));
    }
  };

  const runPrediction = useCallback(() => {
    setIsLoading(true);
    setIsSaved(false);
    
    setTimeout(() => {
      const predResult = predict(features);
      const shapResult = calculateSHAP(features);
      const phenoResult = assignPhenotype(features);
      const importanceResult = getFeatureImportance(features);

      setPrediction(predResult);
      setShapValues(shapResult);
      setPhenotype(phenoResult);
      setImportance(importanceResult);
      setIsLoading(false);
    }, 500);
  }, [features]);

  const handleSaveCase = () => {
    if (prediction && phenotype && shapValues && importance) {
      saveCase(features, prediction, phenotype, shapValues, importance);
      setIsSaved(true);
    }
  };

  const handleReset = () => {
    setFeatures(DEFAULT_FEATURES);
    setPrediction(null);
    setShapValues(null);
    setPhenotype(null);
    setImportance(null);
    setIsSaved(false);
    setPdfFile(null);
    setExtractionResult(null);
  };

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPdfFile(file);
    setIsPdfProcessing(true);

    try {
      // Read file as text - works for text-based PDFs and text files
      const text = await file.text();
      
      // If file appears to be binary PDF, try alternative extraction
      let extractedText = text;
      
      if (text.startsWith('%PDF')) {
        // For binary PDFs, extract readable text between stream markers
        const textMatches = text.match(/(?:BT[\s\S]*?ET|\/T[cdjmw]\s*[\[(][\s\S]*?[\])>])/g);
        if (textMatches) {
          extractedText = textMatches
            .join(' ')
            .replace(/[\x00-\x1F\x7F-\x9F]/g, ' ')
            .replace(/\s+/g, ' ');
        }
        
        // Also try to extract readable ASCII content
        const asciiContent = text.replace(/[^\x20-\x7E\n\r\t]/g, ' ').replace(/\s+/g, ' ');
        extractedText += ' ' + asciiContent;
      }

      // Extract features from the text
      const extracted = extractFeaturesFromText(extractedText);
      const result = summarizeExtraction(extracted);
      
      // Check if we extracted at least some features
      if (result.commonFeatures.length === 0) {
        alert('PDF not readable or missing required clinical values. Please enter values manually.');
        setPdfFile(null);
        setExtractionResult(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      } else {
        setExtractionResult(result);
        setFeatures(result.featureVector);
      }
    } catch (error) {
      console.error('Error processing PDF:', error);
      alert('PDF not readable or missing required clinical values. Please enter values manually.');
      setPdfFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } finally {
      setIsPdfProcessing(false);
    }
  };

  const clearPdf = () => {
    setPdfFile(null);
    setExtractionResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const riskColors = prediction ? RISK_COLORS[prediction.riskLevel] : null;
  const phenoColors = phenotype ? PHENOTYPE_COLORS[phenotype.clusterId] : null;

  return (
    <div className="min-h-screen py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">
            Sepsis <span className="gradient-text">Prediction Engine</span>
          </h1>
          <p className="text-muted-foreground">
            Enter patient clinical parameters or upload a PDF to generate a sepsis risk assessment with explainable AI insights.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Input Panel */}
          <div className="lg:col-span-1">
            <Card className="glass-card sticky top-24">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-primary" />
                  Clinical Parameters
                </CardTitle>
                <CardDescription>
                  Enter vital signs, labs, or upload PDF
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* PDF Upload Section */}
                <div className="mb-6 p-4 border border-dashed border-border/50 rounded-lg bg-secondary/20">
                  <div className="flex items-center gap-2 mb-2">
                    <FileUp className="h-4 w-4 text-primary" />
                    <span className="text-sm font-medium">Upload Patient PDF</span>
                  </div>
                  
                  {!pdfFile ? (
                    <div className="relative">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf"
                        onChange={handlePdfUpload}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        disabled={isPdfProcessing}
                      />
                      <Button variant="outline" className="w-full" disabled={isPdfProcessing}>
                        <Upload className="mr-2 h-4 w-4" />
                        {isPdfProcessing ? 'Processing...' : 'Select PDF File'}
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 p-2 bg-secondary/30 rounded">
                      <FileText className="h-4 w-4 text-primary" />
                      <span className="text-sm flex-1 truncate">{pdfFile.name}</span>
                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={clearPdf}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                  
                  {extractionResult && (
                    <div className="mt-3 text-xs space-y-1">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-emerald-400" />
                        <span className="text-emerald-400">
                          Extracted {extractionResult.commonFeatures.length} features
                        </span>
                      </div>
                      {extractionResult.missingFeatures.length > 0 && (
                        <div className="text-muted-foreground">
                          Using defaults for: {extractionResult.missingFeatures.slice(0, 3).join(', ')}
                          {extractionResult.missingFeatures.length > 3 && ` +${extractionResult.missingFeatures.length - 3} more`}
                        </div>
                      )}
                      <div className="text-muted-foreground">
                        Confidence: {(extractionResult.extractionConfidence * 100).toFixed(0)}%
                      </div>
                    </div>
                  )}
                </div>

                <Tabs defaultValue="vitals" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 mb-4">
                    <TabsTrigger value="vitals">Vitals</TabsTrigger>
                    <TabsTrigger value="labs">Labs & Demo</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="vitals" className="space-y-4">
                    {FEATURE_INFO.filter(f => ['HR', 'O2Sat', 'Temp', 'SBP', 'MAP', 'DBP', 'Resp'].includes(f.key)).map((info) => {
                      const value = features[info.key] as number;
                      const status = getFeatureStatus(info.key, value);
                      const statusColor = getStatusColor(status);
                      const wasExtracted = extractionResult?.commonFeatures.includes(info.key);
                      
                      return (
                        <div key={info.key} className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <Label htmlFor={info.key} className="text-sm flex items-center gap-1">
                              {info.label}
                              {wasExtracted && (
                                <span className="text-[10px] px-1 py-0.5 rounded bg-primary/20 text-primary">PDF</span>
                              )}
                            </Label>
                            <span className={cn('text-xs font-medium', statusColor)}>
                              {status === 'normal' ? 'Normal' : status === 'high' ? 'High' : 'Low'}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Input
                              id={info.key}
                              type="number"
                              step="0.1"
                              min={info.min}
                              max={info.max}
                              value={value}
                              onChange={(e) => handleFeatureChange(info.key, e.target.value)}
                              className="bg-secondary/50"
                            />
                            <span className="text-xs text-muted-foreground w-12">{info.unit}</span>
                          </div>
                        </div>
                      );
                    })}
                  </TabsContent>
                  
                  <TabsContent value="labs" className="space-y-4">
                    {FEATURE_INFO.filter(f => ['Lactate', 'Age', 'ICULOS'].includes(f.key)).map((info) => {
                      const value = features[info.key] as number;
                      const status = getFeatureStatus(info.key, value);
                      const statusColor = getStatusColor(status);
                      const wasExtracted = extractionResult?.commonFeatures.includes(info.key);
                      
                      return (
                        <div key={info.key} className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <Label htmlFor={info.key} className="text-sm flex items-center gap-1">
                              {info.label}
                              {wasExtracted && (
                                <span className="text-[10px] px-1 py-0.5 rounded bg-primary/20 text-primary">PDF</span>
                              )}
                            </Label>
                            <span className={cn('text-xs font-medium', statusColor)}>
                              {status === 'normal' ? 'Normal' : status === 'high' ? 'High' : 'Low'}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Input
                              id={info.key}
                              type="number"
                              step={info.key === 'Lactate' ? '0.1' : '1'}
                              min={info.min}
                              max={info.max}
                              value={value}
                              onChange={(e) => handleFeatureChange(info.key, e.target.value)}
                              className="bg-secondary/50"
                            />
                            <span className="text-xs text-muted-foreground w-12">{info.unit}</span>
                          </div>
                        </div>
                      );
                    })}
                  </TabsContent>
                </Tabs>

                <div className="flex gap-2 mt-6">
                  <Button onClick={runPrediction} disabled={isLoading} className="flex-1 glow-teal">
                    <Brain className="mr-2 h-4 w-4" />
                    {isLoading ? 'Analyzing...' : 'Predict'}
                  </Button>
                  <Button variant="outline" onClick={handleReset}>
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                </div>

                {prediction && (
                  <Button
                    variant="outline"
                    onClick={handleSaveCase}
                    disabled={isSaved}
                    className="w-full mt-2"
                  >
                    {isSaved ? (
                      <>
                        <CheckCircle className="mr-2 h-4 w-4 text-emerald-400" />
                        Case Saved
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        Save Case
                      </>
                    )}
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Results Panel */}
          <div className="lg:col-span-2 space-y-6">
            {!prediction ? (
              <Card className="glass-card">
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <div className="h-16 w-16 rounded-full bg-secondary/50 flex items-center justify-center mb-4">
                    <Brain className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-medium mb-2">No Prediction Yet</h3>
                  <p className="text-sm text-muted-foreground text-center max-w-md">
                    Enter patient clinical parameters or upload a PDF, then click Predict to generate a sepsis risk assessment.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <>
                {/* Prediction Result */}
                <Card className={cn('glass-card border-2', riskColors?.border)}>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        {prediction.prediction === 1 ? (
                          <AlertTriangle className={cn('h-5 w-5', riskColors?.text)} />
                        ) : (
                          <CheckCircle className="h-5 w-5 text-emerald-400" />
                        )}
                        Prediction Result
                      </span>
                      <span className={cn('text-sm font-normal px-3 py-1 rounded-full', riskColors?.bg, riskColors?.text)}>
                        {prediction.riskLevel} Risk
                      </span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="text-center">
                        <div className={cn('text-4xl font-bold', riskColors?.text)}>
                          {(prediction.probability * 100).toFixed(1)}%
                        </div>
                        <div className="text-sm text-muted-foreground mt-1">Sepsis Probability</div>
                      </div>
                      <div className="text-center">
                        <div className="text-4xl font-bold text-foreground">
                          {(prediction.confidence * 100).toFixed(0)}%
                        </div>
                        <div className="text-sm text-muted-foreground mt-1">Model Confidence</div>
                      </div>
                      <div className="text-center">
                        <div className={cn('text-4xl font-bold', phenoColors?.textClass)}>
                          {phenotype?.clusterId}
                        </div>
                        <div className="text-sm text-muted-foreground mt-1">Phenotype Cluster</div>
                      </div>
                      <div className="text-center">
                        <div className="text-4xl font-bold text-primary">
                          {prediction.prediction === 1 ? 'Positive' : 'Negative'}
                        </div>
                        <div className="text-sm text-muted-foreground mt-1">Sepsis Prediction</div>
                      </div>
                    </div>

                    {/* Model Scores */}
                    <div className="mt-6 pt-6 border-t border-border/50">
                      <h4 className="text-sm font-medium mb-3">Individual Model Scores</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="glass rounded-lg p-3 text-center">
                          <div className="text-lg font-semibold text-foreground">
                            {(prediction.modelScores.randomForest * 100).toFixed(1)}%
                          </div>
                          <div className="text-xs text-muted-foreground">Random Forest</div>
                        </div>
                        <div className="glass rounded-lg p-3 text-center">
                          <div className="text-lg font-semibold text-foreground">
                            {(prediction.modelScores.xgboost * 100).toFixed(1)}%
                          </div>
                          <div className="text-xs text-muted-foreground">XGBoost</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Phenotype Card */}
                {phenotype && (
                  <Card className={cn('glass-card border', phenoColors?.bgClass.replace('/20', '/30'))}>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Users className="h-5 w-5 text-primary" />
                        Patient Phenotype
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-start gap-4">
                        <div className={cn('flex-shrink-0 h-12 w-12 rounded-xl flex items-center justify-center text-xl font-bold', phenoColors?.bgClass, phenoColors?.textClass)}>
                          {phenotype.clusterId}
                        </div>
                        <div>
                          <h3 className={cn('text-lg font-semibold', phenoColors?.textClass)}>
                            {phenotype.phenotypeName}
                          </h3>
                          <p className="text-sm text-muted-foreground mt-1">
                            {phenotype.description}
                          </p>
                          <div className="flex flex-wrap gap-2 mt-3">
                            {phenotype.characteristics.map((char, idx) => (
                              <span key={idx} className="text-xs px-2 py-1 rounded-full bg-secondary/50">
                                {char}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* SHAP Explanation */}
                {shapValues && (
                  <Card className="glass-card">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5 text-primary" />
                        SHAP Feature Explanations
                      </CardTitle>
                      <CardDescription>{shapValues.explanation}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {shapValues.topFeatures.map((sv) => (
                          <div key={sv.feature} className="flex items-center gap-3">
                            <div className="w-24 text-sm font-medium">{sv.feature}</div>
                            <div className="flex-1 h-6 bg-secondary/30 rounded-full overflow-hidden relative">
                              <div
                                className={cn(
                                  'absolute top-0 h-full rounded-full transition-all',
                                  sv.direction === 'increases' ? 'bg-red-500/70 left-1/2' : 'bg-emerald-500/70 right-1/2'
                                )}
                                style={{
                                  width: `${Math.min(Math.abs(sv.shapValue) * 500, 50)}%`,
                                }}
                              />
                              <div className="absolute inset-0 flex items-center justify-center">
                                <div className="w-px h-full bg-border" />
                              </div>
                            </div>
                            <div className="w-20 text-right">
                              <span className={cn(
                                'text-sm font-medium',
                                sv.direction === 'increases' ? 'text-red-400' : 'text-emerald-400'
                              )}>
                                {sv.direction === 'increases' ? (
                                  <TrendingUp className="inline h-3 w-3 mr-1" />
                                ) : (
                                  <TrendingDown className="inline h-3 w-3 mr-1" />
                                )}
                                {sv.shapValue > 0 ? '+' : ''}{sv.shapValue.toFixed(3)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Charts */}
                <div className="grid gap-6 md:grid-cols-2">
                  {shapValues && (
                    <Card className="glass-card">
                      <CardHeader>
                        <CardTitle className="text-base">SHAP Waterfall</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <SHAPWaterfall shapValues={shapValues} />
                      </CardContent>
                    </Card>
                  )}
                  
                  {importance && (
                    <Card className="glass-card">
                      <CardHeader>
                        <CardTitle className="text-base">Feature Importance</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <FeatureImportanceChart importance={importance} />
                      </CardContent>
                    </Card>
                  )}
                </div>

                {phenotype && (
                  <Card className="glass-card">
                    <CardHeader>
                      <CardTitle className="text-base">Phenotype Cluster Visualization</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <PhenotypeCluster phenotype={phenotype} />
                    </CardContent>
                  </Card>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Users(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}
