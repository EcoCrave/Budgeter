
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { formatCurrency } from '../../lib/utils';

interface BudgetChartProps {
    data: {
        name: string;
        budget: number;
        spent: number;
        revenue: number;
    }[];
}

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload;
        const remaining = data.budget - data.spent;
        const isOverspent = remaining < 0;

        return (
            <div className="bg-surface p-3 border border-border rounded-md shadow-xl z-50">
                <p className="label font-bold text-text-primary mb-2 border-b border-border pb-1">{label}</p>
                <div className="space-y-1">
                    <p className="text-text-secondary text-sm flex justify-between gap-4">
                        <span>Budget:</span>
                        <span className="font-mono text-text-primary">{formatCurrency(data.budget)}</span>
                    </p>
                    <p className="text-text-secondary text-sm flex justify-between gap-4">
                        <span>Spent:</span>
                        <span className={`font-mono ${isOverspent ? 'text-red-400' : 'text-secondary'}`}>{formatCurrency(data.spent)}</span>
                    </p>
                    <p className="text-text-secondary text-sm flex justify-between gap-4 pt-1 mt-1 border-t border-border border-dashed">
                        <span>{isOverspent ? 'Overspend:' : 'Remaining:'}</span>
                        <span className={`font-mono font-bold ${isOverspent ? 'text-red-500' : 'text-text-primary'}`}>
                            {formatCurrency(Math.abs(remaining))}
                        </span>
                    </p>
                </div>
            </div>
        );
    }
    return null;
};

const BudgetChart: React.FC<BudgetChartProps> = ({ data }) => {
    const chartData = data.map(item => ({
        ...item,
        spentWithin: Math.min(item.spent, item.budget),
        remaining: Math.max(0, item.budget - item.spent),
        overspend: Math.max(0, item.spent - item.budget),
    }));

    return (
        <ResponsiveContainer width="100%" height="100%">
            <BarChart
                data={chartData}
                margin={{
                    top: 20,
                    right: 30,
                    left: 20,
                    bottom: 5,
                }}
            >
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                <XAxis 
                    dataKey="name" 
                    stroke="#9CA3AF" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false} 
                />
                <YAxis 
                    stroke="#9CA3AF" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false} 
                    tickFormatter={(value) => `$${Number(value) / 100000}k`}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }} />
                <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "10px" }} />
                
                <Bar dataKey="spentWithin" stackId="a" fill="#10B981" name="Utilized" />
                <Bar dataKey="remaining" stackId="a" fill="#4B5563" name="Remaining" />
                <Bar dataKey="overspend" stackId="a" fill="#EF4444" name="Overspend" />
            </BarChart>
        </ResponsiveContainer>
    );
};

export default BudgetChart;
