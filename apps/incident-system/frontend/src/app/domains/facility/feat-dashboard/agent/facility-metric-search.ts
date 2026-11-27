interface FacilityMetricOption {
  readonly id: string;
  readonly label: string;
}

export function searchFacilityMetrics(options: readonly FacilityMetricOption[], query: string) {
  const terms = query.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  if (terms.length === 0) return [];

  return options
    .filter(({ id, label }) => {
      const searchable = `${id} ${label}`.toLowerCase();
      return terms.every((term) => searchable.includes(term));
    })
    .slice(0, 10);
}
