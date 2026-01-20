import { Chip, type ChipProps } from '@mui/material';

type Kind = 'lead' | 'review' | 'payment' | 'role' | 'generic';

function mapColor(kind: Kind, value: string): ChipProps['color'] {
  const v = String(value || '').toUpperCase();

  if (kind === 'role') {
    if (v === 'ADMIN') return 'secondary';
    if (v === 'MASTER') return 'primary';
    return 'default';
  }

  if (kind === 'lead') {
    if (v === 'NEW') return 'info';
    if (v === 'IN_PROGRESS') return 'warning';
    if (v === 'CLOSED') return 'success';
    if (v === 'SPAM') return 'error';
  }

  if (kind === 'review') {
    if (v === 'PENDING') return 'warning';
    if (v === 'VISIBLE') return 'success';
    if (v === 'HIDDEN') return 'default';
    if (v === 'REPORTED') return 'error';
  }

  if (kind === 'payment') {
    if (v === 'PENDING') return 'warning';
    if (v === 'PAID') return 'success';
    if (v === 'FAILED') return 'error';
    if (v === 'CANCELLED') return 'default';
  }

  return 'default';
}

export function StatusChip(props: { kind?: Kind; value?: string | null; size?: ChipProps['size'] }) {
  const { kind = 'generic', value, size = 'small' } = props;
  const label = value ? String(value) : '—';
  return <Chip size={size} label={label} color={mapColor(kind, label)} variant="filled" sx={{ fontWeight: 600 }} />;
}
