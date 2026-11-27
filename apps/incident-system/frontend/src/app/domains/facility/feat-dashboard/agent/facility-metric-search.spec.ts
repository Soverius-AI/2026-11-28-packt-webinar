import { describe, expect, it } from 'vitest';
import { searchFacilityMetrics } from './facility-metric-search';

const catalogue = [
  { id: 'cooling-air-temperature', label: 'Cooling tunnel · Air temperature' },
  { id: 'cooling-relative-humidity', label: 'Cooling tunnel · Relative humidity' },
  { id: 'packaging-air-temperature', label: 'Packaging hall · Air temperature' },
];

describe('searchFacilityMetrics', () => {
  it('matches all terms across the room and metric names', () => {
    expect(searchFacilityMetrics(catalogue, 'TEMPERATURE cooling-tunnel')).toEqual([catalogue[0]]);
  });

  it('returns no matches for an empty search or unknown term', () => {
    expect(searchFacilityMetrics(catalogue, '---')).toEqual([]);
    expect(searchFacilityMetrics(catalogue, 'cooling pressure')).toEqual([]);
  });
});
