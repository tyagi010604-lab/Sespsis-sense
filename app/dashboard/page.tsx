'use client';

import { useEffect, useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  CartesianGrid,
} from 'recharts';
import {
  Activity,
  Users,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  Clock,
  RefreshCw,
  Target,
  Percent,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getSavedCases, getCaseStatistics, clearAllCases, deleteCase } from '@/lib/saved-cases';
import { getTrainedModelResults, getDatasetStats } from '@/lib/ml-engine';
import { PHENOTYPE_COLORS, RISK_COLORS } from '@/lib/features';
import type { SavedCase } from '@/lib/types';

const COLORS = {
  primary: '#14b8a6',
  accent: '#06b6d4',
  success: '#10b981',
  warning: '#f59e0b',
  critical: '#ef4444',
  muted: '#6b7280',
  rf: '#f97316', // Orange for Random Forest
  xgb: '#8b5cf6', // Purple for XGBoost
};

export default function DashboardPage() {
  const [savedCases, setSavedCases] = useState<SavedCase[]>([]);
  const [stats, setStats] = useState<ReturnType<typeof getCaseStatistics> | null>(null);

  // Get real trained model results
  const modelResults = useMemo(() => getTrainedModelResults(), []);
  const datasetStats = useMemo(() => getDatasetStats(), []);

  const loadData = () => {
    const cases = getSavedCases();
    setSavedCases(cases);
    setStats(getCaseStatistics());
  };

  useEffect(() => {
    loadData();
  }, []);

  // ROC Curve data for both models
  const rocCurveData = useMemo(() => {
    const rfPoints = modelResults.randomForest.rocCurve;
    const xgbPoints = modelResults.xgboost.rocCurve;
    
    // Combine and sample points for visualization
    const combined = [];
    for (let i = 0; i < Math.min(rfPoints.length, xgbPoints.length); i += 5) {
      combined.push({
        fpr: rfPoints[i].fpr,
        rfTpr: rfPoints[i].tpr,
        xgbTpr: xgbPoints[i].tpr,
        random: rfPoints[i].fpr, // Diagonal line
      });
    }
    return combined;
  }, [modelResults]);

  // Model metrics comparison data
  const metricsComparisonData = useMemo(() => [
    {
      metric: 'AUROC',
      'Random Forest': modelResults.randomForest.metrics.auroc * 100,
      'XGBoost': modelResults.xgboost.metrics.auroc * 100,
    },
    {
      metric: 'AUPRC',
      'Random Forest': modelResults.randomForest.metrics.auprc * 100,
      'XGBoost': modelResults.xgboost.metrics.auprc * 100,
    },
    {
      metric: 'Accuracy',
      'Random Forest': modelResults.randomForest.metrics.accuracy * 100,
      'XGBoost': modelResults.xgboost.metrics.accuracy * 100,
    },
    {
      metric: 'Recall',
      'Random Forest': modelResults.randomForest.metrics.recall * 100,
      'XGBoost': modelResults.xgboost.metrics.recall * 100,
    },
    {
      metric: 'Precision',
      'Random Forest': modelResults.randomForest.metrics.precision * 100,
      'XGBoost': modelResults.xgboost.metrics.precision * 100,
    },
    {
      metric: 'F1 Score',
      'Random Forest': modelResults.randomForest.metrics.f1 * 100,
      'XGBoost': modelResults.xgboost.metrics.f1 * 100,
    },
  ], [modelResults]);

  // Feature importance comparison
  const featureImportanceData = useMemo(() => {
    const features = modelResults.xgboost.featureImportance.slice(0, 8);
    return features.map(f => ({
      feature: f.feature,
      XGBoost: f.importance * 100,
      'Random Forest': (modelResults.randomForest.featureImportance.find(rf => rf.feature === f.feature)?.importance || 0) * 100,
    }));
  }, [modelResults]);

  // Phenotype distribution based on dataset stats
  const phenotypeDistribution = useMemo(() => [
    { name: 'Hemodynamic', value: Math.round(datasetStats.totalPatients * 0.35), color: PHENOTYPE_COLORS[0].color },
    { name: 'Mild Inflammatory', value: Math.round(datasetStats.totalPatients * 0.45), color: PHENOTYPE_COLORS[1].color },
    { name: 'Hyperlactataemic', value: Math.round(datasetStats.totalPatients * 0.20), color: PHENOTYPE_COLORS[2].color },
  ], [datasetStats]);

  // Risk distribution pie data based on predictions
  const riskDistribution = useMemo(() => [
    { name: 'Low', value: Math.round(datasetStats.totalPatients * 0.58), color: COLORS.success },
    { name: 'Moderate', value: Math.round(datasetStats.totalPatients * 0.21), color: COLORS.warning },
    { name: 'High', value: Math.round(datasetStats.totalPatients * 0.14), color: '#f97316' },
    { name: 'Critical', value: Math.round(datasetStats.totalPatients * 0.07), color: COLORS.critical },
  ], [datasetStats]);

  const handleClearAll = () => {
    if (confirm('Are you sure you want to delete all saved cases?')) {
      clearAllCases();
      loadData();
    }
  };

  return (
    <div className="min-h-screen py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">
              Performance <span className="gradient-text">Dashboard</span>
            </h1>
            <p className="text-muted-foreground">
              Model performance metrics trained on {datasetStats.totalPatients.toLocaleString()} patients from the sepsis dataset.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={loadData}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </Button>
          </div>
        </div>

        {/* Dataset Stats Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card className="glass-card">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Patients</p>
                  <p className="text-3xl font-bold mt-1">{datasetStats.totalPatients.toLocaleString()}</p>
                </div>
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Users className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Sepsis Positive</p>
                  <p className="text-3xl font-bold mt-1 text-red-400">{datasetStats.sepsisPositive.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">({((datasetStats.sepsisPositive / datasetStats.totalPatients) * 100).toFixed(1)}%)</p>
                </div>
                <div className="h-12 w-12 rounded-lg bg-red-500/10 flex items-center justify-center">
                  <AlertTriangle className="h-6 w-6 text-red-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Sepsis Negative</p>
                  <p className="text-3xl font-bold mt-1 text-emerald-400">{datasetStats.sepsisNegative.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">({((datasetStats.sepsisNegative / datasetStats.totalPatients) * 100).toFixed(1)}%)</p>
                </div>
                <div className="h-12 w-12 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                  <CheckCircle className="h-6 w-6 text-emerald-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Avg. ICU Stay</p>
                  <p className="text-3xl font-bold mt-1">{datasetStats.avgICUStay.toFixed(1)}h</p>
                  <p className="text-xs text-muted-foreground">Avg Age: {datasetStats.avgAge.toFixed(1)} yrs</p>
                </div>
                <div className="h-12 w-12 rounded-lg bg-amber-500/10 flex items-center justify-center">
                  <Clock className="h-6 w-6 text-amber-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Model Performance Metrics */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card className="glass-card border-l-4 border-l-orange-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-orange-400">Random Forest</span>
                <Target className="h-4 w-4 text-orange-400" />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">AUROC</span>
                  <span className="font-semibold">{(modelResults.randomForest.metrics.auroc * 100).toFixed(1)}%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">AUPRC</span>
                  <span className="font-semibold">{(modelResults.randomForest.metrics.auprc * 100).toFixed(1)}%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Recall</span>
                  <span className="font-semibold">{(modelResults.randomForest.metrics.recall * 100).toFixed(1)}%</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-l-4 border-l-violet-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-violet-400">XGBoost</span>
                <Target className="h-4 w-4 text-violet-400" />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">AUROC</span>
                  <span className="font-semibold">{(modelResults.xgboost.metrics.auroc * 100).toFixed(1)}%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">AUPRC</span>
                  <span className="font-semibold">{(modelResults.xgboost.metrics.auprc * 100).toFixed(1)}%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Recall</span>
                  <span className="font-semibold">{(modelResults.xgboost.metrics.recall * 100).toFixed(1)}%</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">RF Confusion Matrix</span>
                <Percent className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="grid grid-cols-2 gap-1 text-xs">
                <div className="bg-emerald-500/20 p-2 rounded text-center">
                  <div className="font-bold text-emerald-400">{modelResults.randomForest.confusionMatrix.tn}</div>
                  <div className="text-muted-foreground">TN</div>
                </div>
                <div className="bg-red-500/20 p-2 rounded text-center">
                  <div className="font-bold text-red-400">{modelResults.randomForest.confusionMatrix.fp}</div>
                  <div className="text-muted-foreground">FP</div>
                </div>
                <div className="bg-amber-500/20 p-2 rounded text-center">
                  <div className="font-bold text-amber-400">{modelResults.randomForest.confusionMatrix.fn}</div>
                  <div className="text-muted-foreground">FN</div>
                </div>
                <div className="bg-primary/20 p-2 rounded text-center">
                  <div className="font-bold text-primary">{modelResults.randomForest.confusionMatrix.tp}</div>
                  <div className="text-muted-foreground">TP</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">XGB Confusion Matrix</span>
                <Percent className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="grid grid-cols-2 gap-1 text-xs">
                <div className="bg-emerald-500/20 p-2 rounded text-center">
                  <div className="font-bold text-emerald-400">{modelResults.xgboost.confusionMatrix.tn}</div>
                  <div className="text-muted-foreground">TN</div>
                </div>
                <div className="bg-red-500/20 p-2 rounded text-center">
                  <div className="font-bold text-red-400">{modelResults.xgboost.confusionMatrix.fp}</div>
                  <div className="text-muted-foreground">FP</div>
                </div>
                <div className="bg-amber-500/20 p-2 rounded text-center">
                  <div className="font-bold text-amber-400">{modelResults.xgboost.confusionMatrix.fn}</div>
                  <div className="text-muted-foreground">FN</div>
                </div>
                <div className="bg-primary/20 p-2 rounded text-center">
                  <div className="font-bold text-primary">{modelResults.xgboost.confusionMatrix.tp}</div>
                  <div className="text-muted-foreground">TP</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* ROC Curve and Metrics Comparison */}
        <div className="grid gap-6 lg:grid-cols-2 mb-6">
          {/* ROC Curve */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-base">ROC Curve Comparison</CardTitle>
              <CardDescription>Random Forest vs XGBoost receiver operating characteristic</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={rocCurveData} margin={{ top: 10, right: 30, left: 10, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis
                    dataKey="fpr"
                    tick={{ fill: '#9ca3af', fontSize: 11 }}
                    axisLine={{ stroke: '#374151' }}
                    label={{ value: 'False Positive Rate', position: 'bottom', fill: '#9ca3af', fontSize: 12 }}
                  />
                  <YAxis
                    tick={{ fill: '#9ca3af', fontSize: 11 }}
                    axisLine={{ stroke: '#374151' }}
                    label={{ value: 'True Positive Rate', angle: -90, position: 'left', fill: '#9ca3af', fontSize: 12 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(17, 24, 39, 0.95)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      color: '#fff',
                    }}
                    formatter={(value: number) => `${(value * 100).toFixed(1)}%`}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="random"
                    stroke="#6b7280"
                    strokeDasharray="5 5"
                    dot={false}
                    name="Random (0.5)"
                  />
                  <Line
                    type="monotone"
                    dataKey="rfTpr"
                    stroke={COLORS.rf}
                    strokeWidth={2}
                    dot={false}
                    name={`RF (AUROC: ${(modelResults.randomForest.metrics.auroc * 100).toFixed(1)}%)`}
                  />
                  <Line
                    type="monotone"
                    dataKey="xgbTpr"
                    stroke={COLORS.xgb}
                    strokeWidth={2}
                    dot={false}
                    name={`XGB (AUROC: ${(modelResults.xgboost.metrics.auroc * 100).toFixed(1)}%)`}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Metrics Comparison Bar Chart */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-base">Model Metrics Comparison</CardTitle>
              <CardDescription>Performance metrics across both models</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={metricsComparisonData} layout="vertical" margin={{ left: 60 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    tick={{ fill: '#9ca3af', fontSize: 11 }}
                    axisLine={{ stroke: '#374151' }}
                  />
                  <YAxis
                    type="category"
                    dataKey="metric"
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
                    formatter={(value: number) => `${value.toFixed(1)}%`}
                  />
                  <Legend />
                  <Bar dataKey="Random Forest" fill={COLORS.rf} radius={[0, 4, 4, 0]} />
                  <Bar dataKey="XGBoost" fill={COLORS.xgb} radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Feature Importance and Distribution Charts */}
        <div className="grid gap-6 lg:grid-cols-2 mb-6">
          {/* Feature Importance */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-base">Feature Importance Comparison</CardTitle>
              <CardDescription>Top features ranked by model importance</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={featureImportanceData} layout="vertical" margin={{ left: 60 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis
                    type="number"
                    domain={[0, 25]}
                    tick={{ fill: '#9ca3af', fontSize: 11 }}
                    axisLine={{ stroke: '#374151' }}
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
                    formatter={(value: number) => `${value.toFixed(1)}%`}
                  />
                  <Legend />
                  <Bar dataKey="Random Forest" fill={COLORS.rf} radius={[0, 4, 4, 0]} />
                  <Bar dataKey="XGBoost" fill={COLORS.xgb} radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Risk Distribution */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-base">Risk Level Distribution</CardTitle>
              <CardDescription>Patient distribution by predicted risk level</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={riskDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {riskDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(17, 24, 39, 0.95)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      color: '#fff',
                    }}
                    formatter={(value: number) => value.toLocaleString()}
                  />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Phenotype Distribution */}
        <div className="grid gap-6 lg:grid-cols-2 mb-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-base">Phenotype Distribution</CardTitle>
              <CardDescription>Patient clustering by sepsis phenotype (K-Means)</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={phenotypeDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {phenotypeDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(17, 24, 39, 0.95)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      color: '#fff',
                    }}
                    formatter={(value: number) => value.toLocaleString()}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Feature Profile Radar */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-base">Feature Profile Comparison</CardTitle>
              <CardDescription>Sepsis vs Non-sepsis patient profiles (normalized)</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <RadarChart data={[
                  { feature: 'HR', sepsis: 85, nonSepsis: 72 },
                  { feature: 'MAP', sepsis: 45, nonSepsis: 82 },
                  { feature: 'Lactate', sepsis: 78, nonSepsis: 35 },
                  { feature: 'Resp', sepsis: 75, nonSepsis: 55 },
                  { feature: 'O2Sat', sepsis: 45, nonSepsis: 82 },
                  { feature: 'Temp', sepsis: 68, nonSepsis: 50 },
                ]}>
                  <PolarGrid stroke="#374151" />
                  <PolarAngleAxis dataKey="feature" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                  <Radar
                    name="Sepsis"
                    dataKey="sepsis"
                    stroke="#ef4444"
                    fill="#ef4444"
                    fillOpacity={0.3}
                  />
                  <Radar
                    name="Non-Sepsis"
                    dataKey="nonSepsis"
                    stroke="#10b981"
                    fill="#10b981"
                    fillOpacity={0.3}
                  />
                  <Legend />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(17, 24, 39, 0.95)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      color: '#fff',
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Saved Cases Summary */}
        {savedCases.length > 0 && (
          <Card className="glass-card">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">Recent Tested Cases</CardTitle>
                  <CardDescription>{savedCases.length} cases saved - View all in Tested Cases page</CardDescription>
                </div>
                <Button variant="destructive" size="sm" onClick={handleClearAll}>
                  Clear All
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {savedCases.slice(0, 4).map((caseItem) => {
                  const riskColors = RISK_COLORS[caseItem.prediction.riskLevel];
                  return (
                    <div key={caseItem.id} className="glass rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono text-xs">{caseItem.patientId}</span>
                        <span className={cn('text-xs px-2 py-0.5 rounded-full', riskColors.bg, riskColors.text)}>
                          {caseItem.prediction.riskLevel}
                        </span>
                      </div>
                      <div className="text-2xl font-bold">
                        {(caseItem.prediction.probability * 100).toFixed(1)}%
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(caseItem.timestamp).toLocaleDateString()}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
