import { Calendar, Camera, CircleCheck, Clock, Gift, Heart, Mail, MapPin, MessageCircle, Music, Palette, Share2, Sparkles, Users, type LucideIcon } from 'lucide-react';
import type { ItemIcon as IconName } from '@/types/wedding';

const icons: Record<IconName, LucideIcon> = {
  heart: Heart, mail: Mail, music: Music, calendar: Calendar, 'map-pin': MapPin, gift: Gift, camera: Camera, users: Users,
  sparkles: Sparkles, clock: Clock, palette: Palette, share: Share2, 'check-circle': CircleCheck, 'message-circle': MessageCircle,
};

export function ItemIcon({ name }: { name: IconName }) {
  const Icon = icons[name];
  return <span className="ico" aria-hidden="true"><Icon size={22} /></span>;
}
