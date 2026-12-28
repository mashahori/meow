import type { LucideIcon, LucideProps } from 'lucide-react';
import { CircleDollarSign } from 'lucide-react';
import { categoryGroupIcons } from '../lib/category-groups';

type CategoryGroupIconProps = LucideProps & {
  groupSlug: string | null;
  fallback?: LucideIcon;
};

// Categories without a group, or with a group that has no icon, use the fallback icon (money by default).
export function CategoryGroupIcon({
  groupSlug,
  fallback = CircleDollarSign,
  ...props
}: CategoryGroupIconProps) {
  const Icon = (groupSlug && categoryGroupIcons[groupSlug]) || fallback;
  return <Icon {...props} />;
}
