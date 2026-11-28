import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

interface RadarDatum {
  axis: string;
  score: number;
  baseline: number;
}

interface TradeoffRadarChartProps {
  data: RadarDatum[];
  variantName: string;
}

export function TradeoffRadarChart({ data, variantName }: TradeoffRadarChartProps) {
  return (
    <div className="w-full h-[230px] bg-[#101317] border border-[#2A333D] rounded p-2">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="52%" outerRadius="68%" data={data}>
          <PolarGrid stroke="#2A333D" />
          <PolarAngleAxis
            dataKey="axis"
            tick={{ fill: '#E6EBF0', fontSize: 10, fontFamily: 'JetBrains Mono' }}
          />
          <PolarRadiusAxis
            angle={30}
            domain={[0, 100]}
            tick={false}
            axisLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1C232B',
              border: '1px solid #2A333D',
              borderRadius: '4px',
              fontFamily: 'JetBrains Mono',
              fontSize: '11px',
              color: '#E6EBF0',
            }}
          />
          <Radar
            name="Target Baseline"
            dataKey="baseline"
            stroke="#52B8C5"
            strokeDasharray="3 3"
            fill="none"
            strokeWidth={1.4}
          />
          <Radar
            name={variantName}
            dataKey="score"
            stroke="#4B8DCA"
            fill="#4B8DCA"
            fillOpacity={0.24}
            strokeWidth={2}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
