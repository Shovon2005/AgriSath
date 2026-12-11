'use client';

import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';

interface BenchmarkChartProps {
  benchmark: Record<string, any>[];
  selectedModel: string;
  isRegression: boolean;
}

export function BenchmarkChart({
  benchmark,
  selectedModel,
  isRegression,
}: BenchmarkChartProps) {
  if (!benchmark || !benchmark.length) return null;

  const dataKey = isRegression ? 'test_rmse' : 'test_accuracy';
  const metricLabel = isRegression ? 'Test RMSE (lower is better)' : 'Test Accuracy';

  const chartData = benchmark.map((row) => ({
    name: String(row.model_name).replace('Classifier', '').replace('Regressor', ''),
    fullName: row.model_name,
    value: Number(row[dataKey] ?? 0),
    isBaseline: Boolean(row.is_baseline),
    isSelected: row.model_name === selectedModel,
  }));

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 10, right: 16, left: 0, bottom: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 11, fill: '#475569' }}
            interval={0}
            angle={-12}
            textAnchor="end"
            height={44}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#475569' }}
            domain={isRegression ? ['auto', 'auto'] : [0, 1.05]}
          />
          <Tooltip
            formatter={(val: any) => [Number(val).toFixed(4), metricLabel]}
            labelFormatter={(_, payload) => payload?.[0]?.payload?.fullName || ''}
            contentStyle={{
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              fontSize: '12px',
            }}
          />
          <Bar dataKey="value" radius={[6, 6, 0, 0]}>
            {chartData.map((entry, idx) => (
              <Cell
                key={idx}
                fill={
                  entry.isSelected
                    ? '#15803d'
                    : entry.isBaseline
                    ? '#94a3b8'
                    : '#10b981'
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
