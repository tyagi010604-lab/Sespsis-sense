'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  FileText,
  Trash2,
  Search,
  Download,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Eye,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getSavedCases, deleteCase, clearAllCases, getCaseStatistics } from '@/lib/saved-cases';
import { RISK_COLORS, PHENOTYPE_COLORS } from '@/lib/features';
import type { SavedCase } from '@/lib/types';

export default function CasesPage() {
  const [cases, setCases] = useState<SavedCase[]>([]);
  const [filteredCases, setFilteredCases] = useState<SavedCase[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCase, setSelectedCase] = useState<SavedCase | null>(null);
  const [stats, setStats] = useState<ReturnType<typeof getCaseStatistics> | null>(null);
  const [riskFilter, setRiskFilter] = useState<string>('all');

  const loadCases = () => {
    const savedCases = getSavedCases();
    setCases(savedCases);
    setFilteredCases(savedCases);
    setStats(getCaseStatistics());
  };

  useEffect(() => {
    loadCases();
  }, []);

  useEffect(() => {
    let filtered = cases;
    
    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(c =>
        c.patientId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.prediction.riskLevel.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.phenotype.phenotypeName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply risk filter
    if (riskFilter !== 'all') {
      filtered = filtered.filter(c => c.prediction.riskLevel === riskFilter);
    }
    
    setFilteredCases(filtered);
  }, [searchTerm, riskFilter, cases]);

  const handleDelete = (id: string) => {
    if (confirm('Delete this case?')) {
      deleteCase(id);
      loadCases();
      if (selectedCase?.id === id) {
        setSelectedCase(null);
      }
    }
  };

  const handleClearAll = () => {
    if (confirm('Are you sure you want to delete ALL saved cases? This cannot be undone.')) {
      clearAllCases();
      loadCases();
      setSelectedCase(null);
    }
  };

  const exportToCSV = () => {
    const headers = [
      'Case ID', 'Patient ID', 'Date', 'Risk Level', 'Probability', 
      'Cluster', 'Phenotype', 'Confidence',
      'HR', 'O2Sat', 'Temp', 'SBP', 'MAP', 'DBP', 'Resp', 'Lactate', 'Age', 'ICULOS'
    ];
    
    const rows = cases.map(c => [
      c.id,
      c.patientId,
      new Date(c.timestamp).toISOString(),
      c.prediction.riskLevel,
      c.prediction.probability,
      c.phenotype.clusterId,
      c.phenotype.phenotypeName,
      c.phenotype.confidence,
      c.features.HR,
      c.features.O2Sat,
      c.features.Temp,
      c.features.SBP,
      c.features.MAP,
      c.features.DBP,
      c.features.Resp,
      c.features.Lactate,
      c.features.Age,
      c.features.ICULOS,
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sepsis_cases_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">
              Tested <span className="gradient-text">Cases</span>
            </h1>
            <p className="text-muted-foreground">
              View and manage all prediction cases. {cases.length} total cases saved.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={loadCases}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </Button>
            {cases.length > 0 && (
              <>
                <Button variant="outline" size="sm" onClick={exportToCSV}>
                  <Download className="mr-2 h-4 w-4" />
                  Export CSV
                </Button>
                <Button variant="destructive" size="sm" onClick={handleClearAll}>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Clear All
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Statistics Cards */}
        {stats && stats.total > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
            <Card className="glass-card">
              <CardContent className="pt-6">
                <div className="text-sm text-muted-foreground">Total Cases</div>
                <div className="text-3xl font-bold mt-1">{stats.total}</div>
              </CardContent>
            </Card>
            <Card className="glass-card">
              <CardContent className="pt-6">
                <div className="text-sm text-muted-foreground">Sepsis Positive</div>
                <div className="text-3xl font-bold mt-1 text-red-400">{stats.sepsisPositive}</div>
              </CardContent>
            </Card>
            <Card className="glass-card">
              <CardContent className="pt-6">
                <div className="text-sm text-muted-foreground">Sepsis Negative</div>
                <div className="text-3xl font-bold mt-1 text-emerald-400">{stats.sepsisNegative}</div>
              </CardContent>
            </Card>
            <Card className="glass-card">
              <CardContent className="pt-6">
                <div className="text-sm text-muted-foreground">Positive Rate</div>
                <div className="text-3xl font-bold mt-1">
                  {stats.total > 0 ? ((stats.sepsisPositive / stats.total) * 100).toFixed(1) : 0}%
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by Patient ID, Risk Level, or Phenotype..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-secondary/50"
            />
          </div>
          <div className="flex gap-2">
            {['all', 'Low', 'Moderate', 'High', 'Critical'].map((risk) => (
              <Button
                key={risk}
                variant={riskFilter === risk ? 'default' : 'outline'}
                size="sm"
                onClick={() => setRiskFilter(risk)}
                className={cn(
                  riskFilter === risk && risk !== 'all' && RISK_COLORS[risk as keyof typeof RISK_COLORS]?.bg
                )}
              >
                {risk === 'all' ? 'All' : risk}
              </Button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Cases Table */}
          <div className="lg:col-span-2">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  Case Records
                </CardTitle>
                <CardDescription>
                  {filteredCases.length} cases {searchTerm || riskFilter !== 'all' ? 'matching filters' : 'total'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {filteredCases.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">
                      {cases.length === 0 ? 'No Saved Cases' : 'No Cases Match Filter'}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {cases.length === 0 
                        ? 'Run predictions and save cases to see them here.'
                        : 'Try adjusting your search or filter criteria.'}
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Patient ID</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Risk</TableHead>
                          <TableHead>Probability</TableHead>
                          <TableHead>Cluster</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredCases.map((caseItem) => {
                          const riskColors = RISK_COLORS[caseItem.prediction.riskLevel];
                          const phenoColors = PHENOTYPE_COLORS[caseItem.phenotype.clusterId];
                          const isSelected = selectedCase?.id === caseItem.id;
                          
                          return (
                            <TableRow 
                              key={caseItem.id} 
                              className={cn(
                                'cursor-pointer transition-colors',
                                isSelected && 'bg-primary/10'
                              )}
                              onClick={() => setSelectedCase(caseItem)}
                            >
                              <TableCell className="font-mono text-sm">{caseItem.patientId}</TableCell>
                              <TableCell className="text-sm text-muted-foreground">
                                {new Date(caseItem.timestamp).toLocaleDateString()}
                              </TableCell>
                              <TableCell>
                                <span className={cn('text-xs px-2 py-1 rounded-full', riskColors.bg, riskColors.text)}>
                                  {caseItem.prediction.riskLevel}
                                </span>
                              </TableCell>
                              <TableCell className="font-semibold">
                                {(caseItem.prediction.probability * 100).toFixed(1)}%
                              </TableCell>
                              <TableCell>
                                <span className={cn('text-xs px-2 py-1 rounded-full', phenoColors.bgClass, phenoColors.textClass)}>
                                  {caseItem.phenotype.clusterId}
                                </span>
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex justify-end gap-1">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedCase(caseItem);
                                    }}
                                  >
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-red-400 hover:text-red-300"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDelete(caseItem.id);
                                    }}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Case Details Panel */}
          <div className="lg:col-span-1">
            <Card className="glass-card sticky top-24">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Case Details</span>
                  {selectedCase && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => setSelectedCase(null)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {!selectedCase ? (
                  <div className="text-center py-8">
                    <Eye className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground">
                      Select a case to view details
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm text-muted-foreground">Patient ID</div>
                        <div className="font-mono text-lg font-bold">{selectedCase.patientId}</div>
                      </div>
                      {selectedCase.prediction.prediction === 1 ? (
                        <AlertTriangle className="h-8 w-8 text-red-400" />
                      ) : (
                        <CheckCircle className="h-8 w-8 text-emerald-400" />
                      )}
                    </div>

                    {/* Prediction Result */}
                    <div className="space-y-2">
                      <div className="text-sm font-medium">Prediction Result</div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="glass rounded-lg p-3 text-center">
                          <div className={cn('text-2xl font-bold', RISK_COLORS[selectedCase.prediction.riskLevel].text)}>
                            {(selectedCase.prediction.probability * 100).toFixed(1)}%
                          </div>
                          <div className="text-xs text-muted-foreground">Probability</div>
                        </div>
                        <div className="glass rounded-lg p-3 text-center">
                          <div className={cn(
                            'text-sm font-semibold px-2 py-1 rounded-full inline-block',
                            RISK_COLORS[selectedCase.prediction.riskLevel].bg,
                            RISK_COLORS[selectedCase.prediction.riskLevel].text
                          )}>
                            {selectedCase.prediction.riskLevel}
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">Risk Level</div>
                        </div>
                      </div>
                    </div>

                    {/* Phenotype */}
                    <div className="space-y-2">
                      <div className="text-sm font-medium">Phenotype</div>
                      <div className={cn(
                        'rounded-lg p-3',
                        PHENOTYPE_COLORS[selectedCase.phenotype.clusterId].bgClass
                      )}>
                        <div className={cn(
                          'font-semibold',
                          PHENOTYPE_COLORS[selectedCase.phenotype.clusterId].textClass
                        )}>
                          Cluster {selectedCase.phenotype.clusterId}: {selectedCase.phenotype.phenotypeName}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          Confidence: {(selectedCase.phenotype.confidence * 100).toFixed(0)}%
                        </div>
                      </div>
                    </div>

                    {/* Input Features */}
                    <div className="space-y-2">
                      <div className="text-sm font-medium">Input Features</div>
                      <div className="glass rounded-lg p-3 space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Heart Rate</span>
                          <span className="font-medium">{selectedCase.features.HR} bpm</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">O2 Saturation</span>
                          <span className="font-medium">{selectedCase.features.O2Sat}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Temperature</span>
                          <span className="font-medium">{selectedCase.features.Temp}&deg;C</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">MAP</span>
                          <span className="font-medium">{selectedCase.features.MAP} mmHg</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Resp Rate</span>
                          <span className="font-medium">{selectedCase.features.Resp}/min</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Lactate</span>
                          <span className="font-medium">{selectedCase.features.Lactate} mmol/L</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Age</span>
                          <span className="font-medium">{selectedCase.features.Age} yrs</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">ICU LOS</span>
                          <span className="font-medium">{selectedCase.features.ICULOS} hrs</span>
                        </div>
                      </div>
                    </div>

                    {/* Model Scores */}
                    <div className="space-y-2">
                      <div className="text-sm font-medium">Model Scores</div>
                      <div className="glass rounded-lg p-3 space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-orange-400">Random Forest</span>
                          <span className="font-medium">{(selectedCase.prediction.modelScores.randomForest * 100).toFixed(1)}%</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-violet-400">XGBoost</span>
                          <span className="font-medium">{(selectedCase.prediction.modelScores.xgboost * 100).toFixed(1)}%</span>
                        </div>
                      </div>
                    </div>

                    {/* Timestamp */}
                    <div className="text-xs text-muted-foreground text-center">
                      Tested on {new Date(selectedCase.timestamp).toLocaleString()}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
