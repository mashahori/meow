// @vitest-environment jsdom
import { render } from '@testing-library/react';
import { ReceiptText } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { CategoryGroupIcon } from './category-group-icon';

describe('CategoryGroupIcon', () => {
  it('renders the icon of the category group', () => {
    const { container } = render(<CategoryGroupIcon groupSlug="food" />);

    expect(container.querySelector('svg.lucide-utensils')).not.toBeNull();
  });

  it('renders the money icon for categories without a known group', () => {
    const { container: withoutGroup } = render(<CategoryGroupIcon groupSlug={null} />);
    const { container: unknownGroup } = render(<CategoryGroupIcon groupSlug="unknown-group" />);

    expect(withoutGroup.querySelector('svg.lucide-circle-dollar-sign')).not.toBeNull();
    expect(unknownGroup.querySelector('svg.lucide-circle-dollar-sign')).not.toBeNull();
  });

  it('renders the given fallback icon when the category has no group', () => {
    const { container } = render(<CategoryGroupIcon groupSlug={null} fallback={ReceiptText} />);

    expect(container.querySelector('svg.lucide-receipt-text')).not.toBeNull();
  });
});
