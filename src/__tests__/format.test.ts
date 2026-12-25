/// <reference types="jest" />
import { istanbulDay, isToday } from '@/lib/format';

describe('format', () => {
  it('uses Istanbul calendar day', () => {
    // 21:30 UTC = 00:30 next day in Istanbul (UTC+3)
    expect(istanbulDay('2026-12-23T21:30:00Z')).toBe('2026-12-24');
    expect(istanbulDay('2026-12-23T20:30:00Z')).toBe('2026-12-23');
  });

  it('detects today relative to a given moment', () => {
    const now = new Date('2026-12-24T08:00:00Z');
    expect(isToday('2026-12-23T22:15:00Z', now)).toBe(true);
    expect(isToday('2026-12-23T20:15:00Z', now)).toBe(false);
  });
});
