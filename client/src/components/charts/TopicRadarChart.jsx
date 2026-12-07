import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Tooltip } from 'recharts';
import { useTheme } from '../../hooks/useTheme';

export const TopicRadarChart = ({ data = [] }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  if (!data || data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-slate-500 dark:text-slate-400 bg-slate-100/70 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-800">
        No topic mastery data available.
      </div>
    );
  }

  // Format data for radar chart
  const formattedData = data.slice(0, 8).map((item) => ({
    topic: item.topic,
    mastery: item.masteryScore || 0,
  }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={formattedData}>
          <PolarGrid stroke={isDark ? '#334155' : '#cbd5e1'} />
          <PolarAngleAxis dataKey="topic" stroke={isDark ? '#94a3b8' : '#475569'} fontSize={11} />
          <PolarRadiusAxis angle={30} domain={[0, 100]} stroke={isDark ? '#475569' : '#94a3b8'} fontSize={10} />
          <Radar name="Mastery Score" dataKey="mastery" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.4} />
          <Tooltip
            contentStyle={{
              backgroundColor: isDark ? '#1e293b' : '#ffffff',
              borderColor: isDark ? '#334155' : '#e2e8f0',
              borderRadius: '8px',
              color: isDark ? '#f8fafc' : '#0f172a',
            }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TopicRadarChart;
