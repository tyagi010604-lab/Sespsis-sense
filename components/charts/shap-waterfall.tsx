'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Cell,
  ResponsiveContainer,
  ReferenceLine,
  Tooltip,
} from 'recharts';
import type { SHAPExplanation } from '@/lib/types';

interface SHAPWaterfallProps {
  shapValues: SHAPExplanation;
}

export function SHAPWaterfall({ shapValues }: SHAPWaterfallProps) {
  const data = shapValues.topFeatures.slice(0, 8).map((sv) => ({
    feature: sv.feature,
    value: sv.shapValue,
    direction: sv.direction,
  }));

  return (
    <ResponsiveContainer width="100%" height={250}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 10, right: 30, left: 60, bottom: 10 }}
      >
        <XAxis
          type="number"
          domain={[-0.15, 0.15]}
          tickFormatter={(v) => v.toFixed(2)}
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
          width={55}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'rgba(17, 24, 39, 0.95)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '8px',
            color: '#fff',
          }}
          formatter={(value: number) => [value.toFixed(4), 'SHAP Value']}
        />
        <ReferenceLine x={0} stroke="#6b7280" strokeDasharray="3 3" />
        <Bar dataKey="value" radius={[0, 4, 4, 0]}>
          {data.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={entry.direction === 'increases' ? '#ef4444' : '#10b981'}
              fillOpacity={0.8}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
