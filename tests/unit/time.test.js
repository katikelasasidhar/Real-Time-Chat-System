
const { getCurrentTime, formatTime, formatDate } = require('../../src/utils/time');

describe('Time Utilities', () => {
  test('getCurrentTime should return ISO string', () => {
    const time = getCurrentTime();
    expect(typeof time).toBe('string');
    expect(new Date(time).toISOString()).toBe(time);
  });

  test('formatTime should format timestamp correctly', () => {
    const timestamp = '2023-12-01T15:30:45.000Z';
    const formatted = formatTime(timestamp);
    expect(typeof formatted).toBe('string');
    expect(formatted).toMatch(/\d{1,2}:\d{2}:\d{2}\s?(AM|PM)/);
  });

  test('formatDate should format date correctly', () => {
    const timestamp = '2023-12-01T15:30:45.000Z';
    const formatted = formatDate(timestamp);
    expect(typeof formatted).toBe('string');
    expect(formatted).toMatch(/\w{3}\s\d{1,2},\s\d{4}/);
  });
});
