'use client';

import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  Cell,
  Legend,
} from 'recharts';
import type { PhenotypeResult } from '@/lib/types';
import { PHENOTYPE_COLORS } from '@/lib/features';

interface PhenotypeClusterProps {
  phenotype: PhenotypeResult;
}

export function PhenotypeCluster({ phenotype }: PhenotypeClusterProps) {
  // Generate cluster points around centroids
  const generateClusterPoints = (centroid: number[], clusterId: number, count: number) => {
    const points = [];
    for (let i = 0; i < count; i++) {
      points.push({
        x: centroid[0] + (Math.random() - 0.5) * 1.2,
        y: centroid[1] + (Math.random() - 0.5) * 1.2,
        cluster: clusterId,
        isPatient: false,
      });
    }
    return points;
  };

  const clusterData = [
    ...generateClusterPoints(phenotype.clusterCentroids[0], 0, 15),
    ...generateClusterPoints(phenotype.clusterCentroids[1], 1, 20),
    ...generateClusterPoints(phenotype.clusterCentroids[2], 2, 12),
  ];

  const patientPoint = {
    x: phenotype.patientPosition[0],
    y: phenotype.patientPosition[1],
    cluster: phenotype.clusterId,
    isPatient: true,
  };

  return (
    <div>
      <ResponsiveContainer width="100%" height={300}>
        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
          <XAxis
            type="number"
            dataKey="x"
            name="PC1"
            domain={[-3, 3]}
            tick={{ fill: '#9ca3af', fontSize: 11 }}
            axisLine={{ stroke: '#374151' }}
            tickLine={{ stroke: '#374151' }}
            label={{ value: 'PC1 (Hemodynamic)', position: 'bottom', fill: '#9ca3af', fontSize: 11 }}
          />
          <YAxis
            type="number"
            dataKey="y"
            name="PC2"
            domain={[-3, 3]}
            tick={{ fill: '#9ca3af', fontSize: 11 }}
            axisLine={{ stroke: '#374151' }}
            tickLine={{ stroke: '#374151' }}
            label={{ value: 'PC2 (Metabolic)', angle: -90, position: 'insideLeft', fill: '#9ca3af', fontSize: 11 }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'rgba(17, 24, 39, 0.95)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '8px',
              color: '#fff',
            }}
            formatter={(value: number, name: string) => [value.toFixed(2), name]}
          />
          
          {/* Cluster points */}
          <Scatter name="Patients" data={clusterData}>
            {clusterData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={PHENOTYPE_COLORS[entry.cluster as 0 | 1 | 2].color}
                fillOpacity={0.6}
                r={4}
              />
            ))}
          </Scatter>
          
          {/* Current patient point */}
          <Scatter name="Current Patient" data={[patientPoint]}>
            <Cell
              fill={PHENOTYPE_COLORS[patientPoint.cluster as 0 | 1 | 2].color}
              stroke="#fff"
              strokeWidth={3}
              r={10}
            />
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
      
      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-4 mt-4">
        {[0, 1, 2].map((id) => (
          <div key={id} className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: PHENOTYPE_COLORS[id as 0 | 1 | 2].color }}
            />
            <span className="text-xs text-muted-foreground">
              {PHENOTYPE_COLORS[id as 0 | 1 | 2].name}
            </span>
          </div>
        ))}
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full border-2 border-white bg-primary" />
          <span className="text-xs text-muted-foreground">Current Patient</span>
        </div>
      </div>
    </div>
  );
}
