import React from 'react';
import {
  Compass,
  Utensils,
  CalendarCheck,
  User,
  Plus,
  ChevronDown,
  Lock,
  BadgeCheck,
  Search,
  X,
  Languages,
  Coins,
  Clock,
  QrCode,
  RefreshCw,
  ShieldCheck,
  LogOut,
  Trash2,
  ChevronRight,
  Check,
  MapPin,
  CircleAlert,
  ScanLine,
} from 'lucide-react-native';
import { colors } from '../theme/cozyDusk';
const icons = {
  Compass,
  Utensils,
  CalendarCheck,
  User,
  Plus,
  ChevronDown,
  Lock,
  BadgeCheck,
  Search,
  X,
  Languages,
  Coins,
  Clock,
  QrCode,
  RefreshCw,
  ShieldCheck,
  LogOut,
  Trash2,
  ChevronRight,
  Check,
  MapPin,
  CircleAlert,
  ScanLine,
};
export type IconName = keyof typeof icons;
export function Icon({ name, size = 20, color = colors.secondary }: { name: IconName; size?: number; color?: string }) {
  const Glyph = icons[name];
  return <Glyph size={size} color={color} strokeWidth={1.8} accessible={false} />;
}
