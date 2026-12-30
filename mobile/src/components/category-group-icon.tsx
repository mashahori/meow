import { CircleDollarSign, type LucideIcon, type LucideProps } from 'lucide-react-native';
import { categoryGroupIcons } from '@/lib/category-groups';
import { colors } from '@/theme';

type CategoryGroupIconProps = LucideProps & {
  groupSlug: string | null;
  fallback?: LucideIcon;
};

export function CategoryGroupIcon({
  groupSlug,
  fallback = CircleDollarSign,
  ...props
}: CategoryGroupIconProps) {
  const Icon = (groupSlug && categoryGroupIcons[groupSlug]) || fallback;
  return <Icon size={20} color={colors.mutedForeground} {...props} />;
}
