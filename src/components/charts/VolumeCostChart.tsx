import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { CostCurvePoint, CurrencyCode } from '../../types/engineering';
import { formatCurrency } from '../../utils/formatting';

interface VolumeCostChartProps {
  data: CostCurvePoint[];
  targetCeiling: number;
  currency: CurrencyCode;
}

export function VolumeCostChart({ data, targetCeiling, currency }: VolumeCostChartProps) {
  return (
    <div className="w-full h-[210px] bg-[#101317] border border-[#2A333D] rounded p-3">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 12, right: 20, left: 6, bottom: 4 }}>
          <CartesianGrid stroke="#2A333D" strokeDasharray="2 4" strokeOpacity={0.5} />
          <XAxis
            dataKey="volumeLabel"
            stroke="#687786"
            tick={{ fill: '#9BA8B5', fontSize: 10, fontFamily: 'JetBrains Mono' }}
          />
          <YAxis
            stroke="#687786"
            tick={{ fill: '#9BA8B5', fontSize: 10, fontFamily: 'JetBrains Mono' }}
            tickFormatter={(v: number) => formatCurrency(v, currency, 0)}
            width={62}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1C232B',
              border: '1px solid #4B8DCA',
              borderRadius: '4px',
              fontFamily: 'JetBrains Mono',
              fontSize: '11px',
              color: '#E6EBF0',
            }}
            formatter={(value, name) => [
              formatCurrency(Number(value ?? 0), currency, 2),
              name === 'unitBom' ? 'Unit BOM (Est.)' : 'Tooling Amortized / Unit',
            ]}
          />
          <ReferenceLine
            y={targetCeiling}
            stroke="#F87171"
            strokeDasharray="4 4"
            label={{
              value: `Ceiling: ${formatCurrency(targetCeiling, currency, 0)}`,
              fill: '#F87171',
              fontSize: 10,
              fontFamily: 'JetBrains Mono',
              position: 'insideTopRight',
            }}
          />
          <Line
            type="monotone"
            dataKey="unitBom"
            stroke="#4B8DCA"
            strokeWidth={2.2}
            dot={{ r: 3.5, fill: '#4B8DCA', stroke: '#101317', strokeWidth: 1.5 }}
            activeDot={{ r: 5, fill: '#52B8C5' }}
          />
          <Line
            type="monotone"
            dataKey="toolingAmortized"
            stroke="#34D399"
            strokeWidth={1.6}
            strokeDasharray="3 3"
            dot={{ r: 2.5, fill: '#34D399' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
