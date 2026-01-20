import { Paper, Typography } from '@mui/material';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip } from 'recharts';

type Point = { date: string; value: number };

function toSeries(obj: any): Point[] {
  if (Array.isArray(obj)) {
    return obj.map((item: any) => ({
      date: item.date || item.name || item.label || '',
      value: item.value || item.count || item.total || 0,
    }));
  }
    if (Array.isArray(obj?.series)) return obj.series;
    if (Array.isArray(obj?.items)) return obj.items;
    if (Array.isArray(obj?.data)) return obj.data;
  return [];
}

export function LineChartCard({ title, data }: { title: string; data: any }) {
  const series = toSeries(data);
  
  if (!title) {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={series}>
          <XAxis dataKey="date" hide={series.length > 14} />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="value" dot={false} stroke="#1976d2" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    );
  }
  
  return (
    <Paper variant="outlined" sx={{ p: 2, height: 320 }}>
      <Typography variant="subtitle1" sx={{ mb: 1 }}>{title}</Typography>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={series}>
          <XAxis dataKey="date" hide={series.length > 14} />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="value" dot={false} stroke="#1976d2" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </Paper>
  );
}
