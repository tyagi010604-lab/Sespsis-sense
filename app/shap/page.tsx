'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  Cell,
  ReferenceLine,
  ScatterChart,
  Scatter,
  ZAxis,
} from 'recharts';
import {
  Microscope,
  TrendingUp,
  TrendingDown,
  Info,
  RefreshCw,
  Lightbulb,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { calculateSHAP, predict, generateSamplePatients } from '@/lib/ml-engine';
import { FEATURE_INFO, DEFAULT_FEATURES } from '@/lib/features';
import type { ClinicalFeatures, SHAPExplanation } from '@/lib/types';

export default function SHAPPage() {
  const [features, setFeatures] = useState<ClinicalFeatures>(DEFAULT_FEATURES);
  const [shapValues, setShapValues] = useState<SHAPExplanation | null>(null);

  const handleFeatureChange = (key: keyof ClinicalFeatures, value: number[]) => {
    setFeatures((prev) => ({ ...prev, [key]: value[0] }));
  };

  const runAnalysis = () => {
    const result = calculateSHAP(features);
    setShapValues(result);
  };

  // Global feature importance (average across many patients)
  const globalImportance = useMemo(() => {
    const patients = generateSamplePatients(50);
    const allShap = patients.map((p) => calculateSHAP(p));
    
    const featureAvg: Record<string, number> = {};
    
    allShap.forEach((shap) => {
      shap.values.forEach((sv) => {
        if (!featureAvg[sv.feature]) featureAvg[sv.feature] = 0;
        featureAvg[sv.feature] += Math.abs(sv.shapValue);
      });
    });
    
    return Object.entries(featureAvg)
      .map(([feature, total]) => ({
        feature,
        importance: (total / allShap.length) * 100,
      }))
      .sort((a, b) => b.importance - a.importance);
  }, []);

  // SHAP summary plot data (beeswarm simulation)
  const beeswarmData = useMemo(() => {
    const patients = generateSamplePatients(100);
    const data: { feature: string; shapValue: number; featureValue: number }[] = [];
    
    patients.forEach((p) => {
      const shap = calculateSHAP(p);
      shap.values.slice(0, 6).forEach((sv) => {
        const info = FEATURE_INFO.find(f => f.key === sv.feature);
        const normalizedValue = info 
          ? (p[sv.feature as keyof ClinicalFeatures] as number - info.normalMin) / (info.normalMax - info.normalMin)
          : 0.5;
        
        data.push({
          feature: sv.feature,
          shapValue: sv.shapValue + (Math.random() - 0.5) * 0.02,
          featureValue: Math.max(0, Math.min(1, normalizedValue)),
        });
      });
    });
    
    return data;
  }, []);

  const topFeatures = ['ICULOS', 'MAP', 'Lactate', 'HR', 'Resp', 'O2Sat'];

  return (
    <div className="min-h-screen py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">
            SHAP <span className="gradient-text">Explainability</span>
          </h1>
          <p className="text-muted-foreground">
            Understand how each clinical feature contributes to sepsis predictions using SHAP values.
          </p>
        </div>

        {/* Info Card */}
        <Card className="glass-card mb-8 border-primary/30">
          <CardContent className="pt-6">
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Lightbulb className="h-5 w-5 text-primary" />
                </div>
              </div>
              <div>
                <h3 className="font-semibold mb-1">What are SHAP Values?</h3>
                <p className="text-sm text-muted-foreground">
                  SHAP (SHapley Additive exPlanations) values explain how each feature pushes the prediction 
                  away from the baseline. Positive values increase sepsis risk, while negative values decrease it. 
                  The magnitude indicates the strength of the contribution.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Feature Sliders */}
          <div className="lg:col-span-1">
            <Card className="glass-card sticky top-24">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Microscope className="h-5 w-5 text-primary" />
                  Feature Values
                </CardTitle>
                <CardDescription>
                  Adjust values to see how SHAP contributions change
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {FEATURE_INFO.slice(0, 8).map((info) => (
                  <div key={info.key} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">{info.label}</Label>
                      <span className="text-sm font-mono text-muted-foreground">
                        {(features[info.key] as number).toFixed(1)} {info.unit}
                      </span>
                    </div>
                    <Slider
                      value={[features[info.key] as number]}
                      min={info.min}
                      max={info.max}
                      step={(info.max - info.min) / 100}
                      onValueChange={(value) => handleFeatureChange(info.key, value)}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{info.min}</span>
                      <span className="text-emerald-400">{info.normalMin}-{info.normalMax}</span>
                      <span>{info.max}</span>
                    </div>
                  </div>
                ))}

                <Button onClick={runAnalysis} className="w-full glow-teal">
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Calculate SHAP Values
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* SHAP Results */}
          <div className="lg:col-span-2 space-y-6">
            {/* Individual SHAP Values */}
            {shapValues && (
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="text-base">Individual Feature Contributions</CardTitle>
                  <CardDescription>{shapValues.explanation}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {shapValues.values.slice(0, 8).map((sv) => {
                      const maxWidth = 40;
                      const width = Math.min(Math.abs(sv.shapValue) * 400, maxWidth);
                      
                      return (
                        <div key={sv.feature} className="flex items-center gap-4">
                          <div className="w-20 text-sm font-medium">{sv.feature}</div>
                          <div className="flex-1 h-8 bg-secondary/30 rounded relative overflow-hidden">
                            <div className="absolute inset-y-0 left-1/2 w-px bg-border z-10" />
                            <div
                              className={cn(
                                'absolute top-1 bottom-1 rounded transition-all',
                                sv.direction === 'increases'
                                  ? 'bg-red-500/80 left-1/2'
                                  : 'bg-emerald-500/80 right-1/2'
                              )}
                              style={{
                                width: `${width}%`,
                                ...(sv.direction === 'decreases' && { left: `${50 - width}%` }),
                              }}
                            />
                          </div>
                          <div className="w-24 flex items-center gap-1 justify-end">
                            {sv.direction === 'increases' ? (
                              <TrendingUp className="h-4 w-4 text-red-400" />
                            ) : (
                              <TrendingDown className="h-4 w-4 text-emerald-400" />
                            )}
                            <span className={cn(
                              'text-sm font-mono',
                              sv.direction === 'increases' ? 'text-red-400' : 'text-emerald-400'
                            )}>
                              {sv.shapValue > 0 ? '+' : ''}{sv.shapValue.toFixed(4)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-6 pt-4 border-t border-border/50">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Base Value (avg prediction)</span>
                      <span className="font-mono">{shapValues.baseValue.toFixed(3)}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm mt-2">
                      <span className="text-muted-foreground">Output Value (prediction)</span>
                      <span className="font-mono font-semibold text-primary">
                        {shapValues.outputValue.toFixed(3)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Global Feature Importance */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-base">Global Feature Importance</CardTitle>
                <CardDescription>Average absolute SHAP values across all patients</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={globalImportance.slice(0, 8)}
                    layout="vertical"
                    margin={{ top: 10, right: 30, left: 70, bottom: 10 }}
                  >
                    <XAxis
                      type="number"
                      tick={{ fill: '#9ca3af', fontSize: 11 }}
                      axisLine={{ stroke: '#374151' }}
                      tickLine={{ stroke: '#374151' }}
                    />
                    <YAxis
                      type="category"
                      dataKey="feature"
                      tick={{ fill: '#e5e7eb', fontSize: 12 }}
                      axisLine={{ stroke: '#374151' }}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(17, 24, 39, 0.95)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '8px',
                        color: '#fff',
                      }}
                      formatter={(value: number) => [`${value.toFixed(2)}`, 'Mean |SHAP|']}
                    />
                    <Bar dataKey="importance" radius={[0, 4, 4, 0]}>
                      {globalImportance.slice(0, 8).map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={`hsl(${170 + index * 15}, 70%, ${55 - index * 3}%)`}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* SHAP Summary Plot (Beeswarm) */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-base">SHAP Summary Plot</CardTitle>
                <CardDescription>
                  Distribution of SHAP values across patients. Color indicates feature value (red = high, blue = low).
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {topFeatures.map((feature) => {
                    const featureData = beeswarmData.filter((d) => d.feature === feature);
                    
                    return (
                      <div key={feature} className="flex items-center gap-4">
                        <div className="w-16 text-sm font-medium">{feature}</div>
                        <div className="flex-1 h-6 relative">
                          <div className="absolute inset-y-0 left-1/2 w-px bg-border" />
                          {featureData.slice(0, 30).map((d, i) => {
                            const left = 50 + d.shapValue * 400;
                            const hue = 200 - d.featureValue * 200; // Blue (low) to Red (high)
                            
                            return (
                              <div
                                key={i}
                                className="absolute w-2 h-2 rounded-full opacity-70"
                                style={{
                                  left: `${Math.max(5, Math.min(95, left))}%`,
                                  top: `${20 + Math.random() * 60}%`,
                                  backgroundColor: `hsl(${hue}, 70%, 50%)`,
                                }}
                              />
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                {/* Color legend */}
                <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                  <span>Feature Value:</span>
                  <div className="w-32 h-3 rounded" style={{
                    background: 'linear-gradient(to right, hsl(200, 70%, 50%), hsl(0, 70%, 50%))'
                  }} />
                  <div className="flex justify-between w-32">
                    <span>Low</span>
                    <span>High</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Feature Interaction Info */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Info className="h-4 w-4 text-primary" />
                  Interpretation Guide
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="h-5 w-5 text-red-400" />
                      <span className="font-medium text-red-400">Increases Risk</span>
                    </div>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>High ICULOS (prolonged ICU stay)</li>
                      <li>Elevated Lactate (&gt;2 mmol/L)</li>
                      <li>Tachycardia (HR &gt;100 bpm)</li>
                      <li>Tachypnea (Resp &gt;22/min)</li>
                      <li>Fever or hypothermia</li>
                    </ul>
                  </div>
                  <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingDown className="h-5 w-5 text-emerald-400" />
                      <span className="font-medium text-emerald-400">Decreases Risk</span>
                    </div>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>Normal MAP (70-105 mmHg)</li>
                      <li>Good O2 saturation (&gt;95%)</li>
                      <li>Normal heart rate (60-100 bpm)</li>
                      <li>Normal respiratory rate (12-20)</li>
                      <li>Shorter ICU stay</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
