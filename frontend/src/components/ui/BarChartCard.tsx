import { Paper, Typography } from '@mui/material';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';

type DataPoint = { [key: string]: string | number };

export function BarChartCard({ 
  title, 
  data, 
  dataKey,
  xKey = 'date',
}: { 
  title: string; 
  data: DataPoint[]; 
  dataKey?: string;
  xKey?: string;
}) {
  if (!Array.isArray(data) || data.length === 0) {
    return (
      <Paper variant="outlined" sx={{ p: 2, height: 320 }}>
        <Typography variant="subtitle1" sx={{ mb: 1 }}>{title}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mt: 8 }}>
          Нет данных для отображения
        </Typography>
      </Paper>
    );
  }

  // Определяем ключи для отображения
  const keys = dataKey 
    ? [dataKey]
    : Object.keys(data[0]).filter(k => k !== xKey && typeof data[0][k] === 'number').slice(0, 3);

  return (
    <Paper variant="outlined" sx={{ p: 2, height: 320 }}>
      <Typography variant="subtitle1" sx={{ mb: 1 }}>{title}</Typography>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey={xKey} />
          <YAxis />
          <Tooltip />
          {keys.length > 1 && <Legend />}
          {keys.map((key, index) => (
            <Bar 
              key={key} 
              dataKey={key} 
              fill={index === 0 ? '#1976d2' : index === 1 ? '#dc004e' : '#ed6c02'} 
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </Paper>
  );
}
