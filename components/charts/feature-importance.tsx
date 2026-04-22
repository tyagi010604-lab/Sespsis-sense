'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  Cell,
} from 'recharts';
import type { FeatureImportance } from '@/lib/types';

interface FeatureImportanceChartProps {
  importance: FeatureImportance[];
}

const COLORS = ['#14b8a6', '#06b6d4', '#0ea5e9', '#8b5cf6', '#f59e0b', '#ef4444', '#10b981', '#f97316'];

export function FeatureImportanceChart({ importance }: FeatureImportanceChartProps) {
  const data = importance.slice(0, 8).map((item, idx) => ({
    feature: item.feature,
    importance: item.importance * 100,
    color: COLORS[idx % COLORS.length],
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
          domain={[0, 'auto']}
          tickFormatter={(v) => `${v.toFixed(1)}%`}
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
          formatter={(value: number) => [`${value.toFixed(2)}%`, 'Importance']}
        />
        <Bar dataKey="importance" radius={[0, 4, 4, 0]}>
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.85} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
