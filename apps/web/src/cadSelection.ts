export type CadSurfaceHit = { distance: number; object: { name: string } };

/** Return unique part names whose front surfaces are coincident at a click point. */
export function coincidentHitPartNames(hits: readonly CadSurfaceHit[], tolerance: number): string[] {
  if (!hits.length || !Number.isFinite(hits[0].distance)) return [];
  const nearest = hits[0].distance;
  return [...new Set(hits.filter(hit => Number.isFinite(hit.distance) &&
    Math.abs(hit.distance - nearest) <= tolerance).map(hit => hit.object.name).filter(Boolean))];
}
