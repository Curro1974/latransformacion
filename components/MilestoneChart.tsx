
import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { Targets } from '../types';

interface MilestoneChartProps {
  targets: Targets[];
}

export const MilestoneChart: React.FC<MilestoneChartProps> = ({ targets }) => {
  const chartData = targets.map((p, index) => ({
    name: `M${index + 1}`,
    Weight: p.weightKg,
    "Body Fat %": p.bodyFatPercentage,
    "Cumulative Muscle Gain": p.cumulativeMuscleGainKg,
  }));

  return (
    <div className="bg-slate-800/50 rounded-xl shadow-lg p-6 border border-slate-700 h-full">
      <h3 className="text-2xl font-bold text-white mb-4">Your 12-Month Trajectory</h3>
      <div style={{ width: '100%', height: 300 }}>
        <ResponsiveContainer>
          <LineChart
            data={chartData}
            margin={{
              top: 5,
              right: 20,
              left: -10,
              bottom: 5,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
            <XAxis dataKey="name" tick={{ fill: '#94a3b8' }} stroke="#64748b" />
            <YAxis yAxisId="left" tick={{ fill: '#94a3b8' }} stroke="#64748b" label={{ value: 'kg', angle: -90, position: 'insideLeft', fill: '#94a3b8' }} />
            <YAxis yAxisId="right" orientation="right" tick={{ fill: '#94a3b8' }} stroke="#64748b" label={{ value: '%', angle: -90, position: 'insideRight', fill: '#94a3b8' }} />
            <Tooltip
                contentStyle={{ 
                    backgroundColor: 'rgba(30, 41, 59, 0.9)', 
                    borderColor: '#475569',
                    color: '#e2e8f0'
                }}
                labelStyle={{ color: '#cbd5e1' }}
            />
            <Legend wrapperStyle={{ color: '#cbd5e1' }} />
            <Line yAxisId="left" type="monotone" dataKey="Weight" stroke="#38bdf8" strokeWidth={2} activeDot={{ r: 8 }} />
            <Line yAxisId="right" type="monotone" dataKey="Body Fat %" stroke="#34d399" strokeWidth={2} />
            <Line yAxisId="left" type="monotone" dataKey="Cumulative Muscle Gain" stroke="#f472b6" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
