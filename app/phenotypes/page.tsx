'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  BarChart,
  Bar,
} from 'recharts';
import {
  Users,
  Activity,
  Droplet,
  Heart,
  Thermometer,
  Wind,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { generateSamplePatients, assignPhenotype, predict } from '@/lib/ml-engine';
import { PHENOTYPE_COLORS } from '@/lib/features';

const phenotypeDetails = [
  {
    id: 0,
    name: 'Hemodynamic Instability',
    shortName: 'Hemodynamic',
    color: PHENOTYPE_COLORS[0].color,
    bgClass: PHENOTYPE_COLORS[0].bgClass,
    textClass: PHENOTYPE_COLORS[0].textClass,
    icon: Heart,
    description: 'Characterized by cardiovascular compromise with low blood pressure and compensatory tachycardia.',
    characteristics: [
      'MAP typically <65 mmHg',
      'Heart rate >100 bpm',
      'Requires vasopressor support',
      'Moderate lactate elevation',
    ],
    treatment: [
      'Aggressive fluid resuscitation',
      'Early vasopressor initiation',
      'Continuous hemodynamic monitoring',
      'Target MAP >65 mmHg',
    ],
    mortality: '28%',
    avgICU: '6.2 days',
  },
  {
    id: 1,
    name: 'Mild Inflammatory',
    shortName: 'Inflammatory',
    color: PHENOTYPE_COLORS[1].color,
    bgClass: PHENOTYPE_COLORS[1].bgClass,
    textClass: PHENOTYPE_COLORS[1].textClass,
    icon: Thermometer,
    description: 'Early-stage sepsis with preserved hemodynamic function and mild inflammatory markers.',
    characteristics: [
      'Stable blood pressure',
      'Mild tachycardia',
      'Normal lactate levels',
      'Early infection signs',
    ],
    treatment: [
      'Early broad-spectrum antibiotics',
      'Source control',
      'Close monitoring',
      'Standard supportive care',
    ],
    mortality: '12%',
    avgICU: '3.5 days',
  },
  {
    id: 2,
    name: 'Hyperlactataemic Shock',
    shortName: 'Hyperlactataemic',
    color: PHENOTYPE_COLORS[2].color,
    bgClass: PHENOTYPE_COLORS[2].bgClass,
    textClass: PHENOTYPE_COLORS[2].textClass,
    icon: Droplet,
    description: 'Severe metabolic derangement with tissue hypoperfusion and multi-organ involvement.',
    characteristics: [
      'Lactate >4 mmol/L',
      'Profound hypotension',
      'Significant tachycardia',
      'Organ dysfunction',
    ],
    treatment: [
      'Intensive monitoring (ICU)',
      'Aggressive resuscitation',
      'Multi-organ support',
      'Lactate-guided therapy',
    ],
    mortality: '45%',
    avgICU: '12.8 days',
  },
];

export default function PhenotypesPage() {
  // Generate sample data
  const clusterData = useMemo(() => {
    const patients = generateSamplePatients(150);
    return patients.map((p) => {
      const phenotype = assignPhenotype(p);
      const pred = predict(p);
      return {
        x: phenotype.patientPosition[0],
        y: phenotype.patientPosition[1],
        clusterId: phenotype.clusterId,
        probability: pred.probability,
        HR: p.HR,
        MAP: p.MAP,
        Lactate: p.Lactate,
      };
    });
  }, []);

  // Phenotype radar profiles
  const radarProfiles = [
    {
      feature: 'HR',
      'Hemodynamic': 85,
      'Inflammatory': 55,
      'Hyperlactataemic': 95,
    },
    {
      feature: 'MAP',
      'Hemodynamic': 35,
      'Inflammatory': 75,
      'Hyperlactataemic': 40,
    },
    {
      feature: 'Lactate',
      'Hemodynamic': 60,
      'Inflammatory': 25,
      'Hyperlactataemic': 95,
    },
    {
      feature: 'Resp',
      'Hemodynamic': 70,
      'Inflammatory': 45,
      'Hyperlactataemic': 85,
    },
    {
      feature: 'O2Sat',
      'Hemodynamic': 65,
      'Inflammatory': 85,
      'Hyperlactataemic': 45,
    },
    {
      feature: 'ICULOS',
      'Hemodynamic': 65,
      'Inflammatory': 35,
      'Hyperlactataemic': 90,
    },
  ];

  // Outcome comparison
  const outcomeData = phenotypeDetails.map((p) => ({
    name: p.shortName,
    mortality: parseInt(p.mortality),
    icuDays: parseFloat(p.avgICU),
    color: p.color,
  }));

  // Distribution counts
  const distribution = useMemo(() => {
    const counts = { 0: 0, 1: 0, 2: 0 };
    clusterData.forEach((d) => {
      counts[d.clusterId as 0 | 1 | 2]++;
    });
    return counts;
  }, [clusterData]);

  return (
    <div className="min-h-screen py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">
            Patient <span className="gradient-text">Phenotyping</span>
          </h1>
          <p className="text-muted-foreground">
            Sepsis patients are clustered into three distinct phenotypes using K-Means clustering,
            enabling personalized treatment strategies.
          </p>
        </div>

        {/* Phenotype Cards */}
        <div className="grid gap-6 md:grid-cols-3 mb-8">
          {phenotypeDetails.map((phenotype) => {
            const Icon = phenotype.icon;
            const count = distribution[phenotype.id as 0 | 1 | 2];
            const percentage = ((count / clusterData.length) * 100).toFixed(1);
            
            return (
              <Card key={phenotype.id} className={cn('glass-card border-2', `border-[${phenotype.color}]/30`)}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className={cn('h-12 w-12 rounded-xl flex items-center justify-center', phenotype.bgClass)}>
                      <Icon className={cn('h-6 w-6', phenotype.textClass)} />
                    </div>
                    <div className="text-right">
                      <div className={cn('text-2xl font-bold', phenotype.textClass)}>{count}</div>
                      <div className="text-xs text-muted-foreground">{percentage}%</div>
                    </div>
                  </div>
                  <CardTitle className={cn('mt-4', phenotype.textClass)}>
                    Cluster {phenotype.id}: {phenotype.name}
                  </CardTitle>
                  <CardDescription className="text-sm">{phenotype.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium mb-2">Key Characteristics</h4>
                    <ul className="space-y-1">
                      {phenotype.characteristics.map((char, idx) => (
                        <li key={idx} className="text-xs text-muted-foreground flex items-start gap-2">
                          <span className={cn('mt-1 h-1.5 w-1.5 rounded-full flex-shrink-0', phenotype.bgClass.replace('/20', ''))} />
                          {char}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div className="pt-4 border-t border-border/50">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-xs text-muted-foreground">Mortality</div>
                        <div className={cn('text-lg font-semibold', phenotype.textClass)}>
                          {phenotype.mortality}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-muted-foreground">Avg ICU Stay</div>
                        <div className="text-lg font-semibold">{phenotype.avgICU}</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Cluster Visualization */}
        <div className="grid gap-6 lg:grid-cols-2 mb-8">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-base">PCA Cluster Visualization</CardTitle>
              <CardDescription>
                2D projection of patient clusters using principal component analysis
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <ScatterChart margin={{ top: 20, right: 20, bottom: 30, left: 20 }}>
                  <XAxis
                    type="number"
                    dataKey="x"
                    domain={[-3.5, 3.5]}
                    tick={{ fill: '#9ca3af', fontSize: 11 }}
                    axisLine={{ stroke: '#374151' }}
                    label={{ value: 'PC1 (Hemodynamic)', position: 'bottom', fill: '#9ca3af', fontSize: 11, offset: -5 }}
                  />
                  <YAxis
                    type="number"
                    dataKey="y"
                    domain={[-3.5, 3.5]}
                    tick={{ fill: '#9ca3af', fontSize: 11 }}
                    axisLine={{ stroke: '#374151' }}
                    label={{ value: 'PC2 (Metabolic)', angle: -90, position: 'insideLeft', fill: '#9ca3af', fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(17, 24, 39, 0.95)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      color: '#fff',
                    }}
                    formatter={(value: number, name: string) => {
                      if (name === 'x') return [value.toFixed(2), 'PC1'];
                      if (name === 'y') return [value.toFixed(2), 'PC2'];
                      return [value, name];
                    }}
                  />
                  <Scatter name="Patients" data={clusterData}>
                    {clusterData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={PHENOTYPE_COLORS[entry.clusterId as 0 | 1 | 2].color}
                        fillOpacity={0.7}
                      />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
              
              {/* Legend */}
              <div className="flex flex-wrap justify-center gap-4 mt-4">
                {phenotypeDetails.map((p) => (
                  <div key={p.id} className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: p.color }}
                    />
                    <span className="text-xs text-muted-foreground">{p.shortName}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-base">Phenotype Feature Profiles</CardTitle>
              <CardDescription>
                Comparative radar chart of normalized feature values by phenotype
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <RadarChart data={radarProfiles}>
                  <PolarGrid stroke="#374151" />
                  <PolarAngleAxis dataKey="feature" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#6b7280', fontSize: 10 }} />
                  <Radar
                    name="Hemodynamic"
                    dataKey="Hemodynamic"
                    stroke={PHENOTYPE_COLORS[0].color}
                    fill={PHENOTYPE_COLORS[0].color}
                    fillOpacity={0.2}
                  />
                  <Radar
                    name="Inflammatory"
                    dataKey="Inflammatory"
                    stroke={PHENOTYPE_COLORS[1].color}
                    fill={PHENOTYPE_COLORS[1].color}
                    fillOpacity={0.2}
                  />
                  <Radar
                    name="Hyperlactataemic"
                    dataKey="Hyperlactataemic"
                    stroke={PHENOTYPE_COLORS[2].color}
                    fill={PHENOTYPE_COLORS[2].color}
                    fillOpacity={0.2}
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

        {/* Outcomes Comparison */}
        <Card className="glass-card mb-8">
          <CardHeader>
            <CardTitle className="text-base">Outcome Comparison by Phenotype</CardTitle>
            <CardDescription>
              Mortality rates and average ICU stay across phenotype clusters
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 lg:grid-cols-2">
              <div>
                <h4 className="text-sm font-medium mb-4 text-center">Mortality Rate (%)</h4>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={outcomeData}>
                    <XAxis
                      dataKey="name"
                      tick={{ fill: '#9ca3af', fontSize: 11 }}
                      axisLine={{ stroke: '#374151' }}
                    />
                    <YAxis
                      tick={{ fill: '#9ca3af', fontSize: 11 }}
                      axisLine={{ stroke: '#374151' }}
                      domain={[0, 50]}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(17, 24, 39, 0.95)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '8px',
                        color: '#fff',
                      }}
                    />
                    <Bar dataKey="mortality" radius={[4, 4, 0, 0]}>
                      {outcomeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div>
                <h4 className="text-sm font-medium mb-4 text-center">Average ICU Stay (days)</h4>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={outcomeData}>
                    <XAxis
                      dataKey="name"
                      tick={{ fill: '#9ca3af', fontSize: 11 }}
                      axisLine={{ stroke: '#374151' }}
                    />
                    <YAxis
                      tick={{ fill: '#9ca3af', fontSize: 11 }}
                      axisLine={{ stroke: '#374151' }}
                      domain={[0, 15]}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(17, 24, 39, 0.95)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '8px',
                        color: '#fff',
                      }}
                    />
                    <Bar dataKey="icuDays" radius={[4, 4, 0, 0]}>
                      {outcomeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Treatment Recommendations */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              Treatment Recommendations by Phenotype
            </CardTitle>
            <CardDescription>
              Evidence-based treatment strategies tailored to each sepsis phenotype
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-3">
              {phenotypeDetails.map((phenotype) => (
                <div
                  key={phenotype.id}
                  className={cn('p-4 rounded-lg border', phenotype.bgClass, `border-[${phenotype.color}]/30`)}
                >
                  <h4 className={cn('font-semibold mb-3', phenotype.textClass)}>
                    {phenotype.shortName}
                  </h4>
                  <ul className="space-y-2">
                    {phenotype.treatment.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <CheckCircle className={cn('h-4 w-4 mt-0.5 flex-shrink-0', phenotype.textClass)} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
