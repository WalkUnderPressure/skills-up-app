import { formatPostViews } from './formatPostViews';

describe('formatPostViews', () => {
  test.each([undefined, null])('shows the empty label when views are %s', (views) => {
    expect(formatPostViews(views, 'No views yet')).toBe('No views yet');
  });

  it('keeps zero as a valid view count', () => {
    expect(formatPostViews(0, 'No views yet')).toBe('0');
  });
});
