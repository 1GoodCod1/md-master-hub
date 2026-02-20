import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { AvatarPlaceholder } from '@/components/ui/AvatarPlaceholder';
import { cn } from '@/lib/utils';

interface AvatarSectionProps {
  avatarUrl: string | null;
  avatarPath: string | undefined;
}

export default function AvatarSection({ avatarUrl, avatarPath }: AvatarSectionProps) {
  const hasAvatar = Boolean(avatarUrl);
  const sizeClass = hasAvatar ? 'size-60' : 'size-36';
  const sizePx = hasAvatar ? 240 : 144;

  return (
    <Card className="h-full border-border bg-card transition-shadow hover:shadow-lg">
      <CardContent className="flex min-h-[320px] items-center justify-center p-8">
        <Avatar
          key={avatarPath ?? 'no-avatar'}
          className={cn(
            sizeClass,
            'border-4 transition-all duration-200 hover:scale-105',
            hasAvatar
              ? 'border-primary/30 shadow-lg'
              : 'border-transparent shadow-md'
          )}
        >
          <AvatarImage src={avatarUrl ?? undefined} alt="Avatar" className="object-cover" />
          <AvatarFallback className="overflow-hidden rounded-full bg-transparent p-0">
            <AvatarPlaceholder role="client" height={sizePx} />
          </AvatarFallback>
        </Avatar>
      </CardContent>
    </Card>
  );
}
