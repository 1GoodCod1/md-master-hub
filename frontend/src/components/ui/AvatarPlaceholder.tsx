import { getInitials } from '@/utils/initials';
import { gradientFromId } from '@/utils/avatarTheme';

export function AvatarPlaceholder({
  id,
  name,
  height = 200,
  variant = 'default',
}: {
  id?: string;
  name?: string;
  height?: number;
  variant?: 'default' | 'vip' | 'premium';
}) {
  const initials = getInitials(name);
  const { c1, c2 } = gradientFromId(id);

  const gradient =
    variant === 'vip'
      ? 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)'
      : variant === 'premium'
        ? 'linear-gradient(135deg, #89f7fe 0%, #66a6ff 100%)'
        : `linear-gradient(135deg, ${c1} 0%, ${c2} 100%)`;

  const fontSize = Math.max(28, Math.floor(height / 3));

  return (
    <div
      className="relative flex h-full w-full select-none items-center justify-center overflow-hidden text-white"
      style={{ height, background: gradient }}
    >
      <div
        className="absolute inset-0 rounded-none"
        style={{
          background:
            'radial-gradient(circle at 30% 20%, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0) 45%)',
        }}
      />
      <span
        className="relative font-black tracking-widest"
        style={{
          fontSize,
          textShadow: '0 6px 18px rgba(0,0,0,0.25)',
        }}
      >
        {initials}
      </span>
    </div>
  );
}
