import { Paper, Stack, Typography } from '@mui/material';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';

type AnyObj = Record<string, any>;

function isObj(v: any): v is AnyObj {
  return v && typeof v === 'object' && !Array.isArray(v);
}

function pickXKey(sample: AnyObj): string | null {
  const candidates = ['date', 'day', 'month', 'week', 'period', 'label', 'name', 'time'];
  for (const k of candidates) if (k in sample) return k;
  const first = Object.keys(sample)[0];
  return first ?? null;
}

function pickYKeys(sample: AnyObj): string[] {
  const keys = Object.keys(sample).filter((k) => typeof sample[k] === 'number');
  return keys.filter((k) => !['id', 'countId'].includes(k));
}

function toSeriesCandidates(data: AnyObj): Array<{ title: string; rows: AnyObj[] }> {
  const out: Array<{ title: string; rows: AnyObj[] }> = [];
  for (const [k, v] of Object.entries(data)) {
    if (Array.isArray(v) && v.length && isObj(v[0])) {
      out.push({ title: k, rows: v as AnyObj[] });
    }
  }
  return out;
}

export function AutoCharts({ data, title }: { data: any; title?: string }) {
  if (!data || typeof data !== 'object') {
    return null;
  }

  const series = toSeriesCandidates(data as AnyObj);
  if (!series.length) return null;

  return (
    <Stack spacing={2}>
      {title ? <Typography variant="h6">{title}</Typography> : null}
      {series.map((s) => {
        const xKey = pickXKey(s.rows[0]);
        const yKeys = pickYKeys(s.rows[0]);
        if (!xKey || !yKeys.length) return null;

        const useBar = yKeys.length === 1 && /count|total|sum/i.test(yKeys[0]);

        return (
          <Paper key={s.title} variant="outlined" sx={{ p: 2, height: 320 }}>
            <Typography variant="subtitle1" sx={{ mb: 1 }}>
              {s.title}
            </Typography>
            <ResponsiveContainer width="100%" height="100%">
              {useBar ? (
                <BarChart data={s.rows}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey={xKey} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey={yKeys[0]} />
                </BarChart>
              ) : (
                <LineChart data={s.rows}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey={xKey} />
                  <YAxis />
                  <Tooltip />
                  {yKeys.slice(0, 3).map((yk) => (
                    <Line key={yk} type="monotone" dataKey={yk} dot={false} />
                  ))}
                </LineChart>
              )}
            </ResponsiveContainer>
          </Paper>
        );
      })}
    </Stack>
  );
}
