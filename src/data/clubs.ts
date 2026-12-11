export interface ClubSpec {
  id: string;
  name: string;
  shortName: string;
  maxDistance: number;
  loftDeg: number;
  windFactor: number;
  spinFactor: number;
  isPutter?: boolean;
}

export const CLUBS: ClubSpec[] = [
  { id: '1W', name: '1 Wood (Driver)', shortName: '1W', maxDistance: 130, loftDeg: 18, windFactor: 1.0, spinFactor: 1.0 },
  { id: '3W', name: '3 Wood', shortName: '3W', maxDistance: 105, loftDeg: 22, windFactor: 0.9, spinFactor: 1.05 },
  { id: '5I', name: '5 Iron', shortName: '5I', maxDistance: 80, loftDeg: 28, windFactor: 0.75, spinFactor: 1.15 },
  { id: '7I', name: '7 Iron', shortName: '7I', maxDistance: 60, loftDeg: 34, windFactor: 0.65, spinFactor: 1.25 },
  { id: 'PW', name: 'Pitching Wedge', shortName: 'PW', maxDistance: 35, loftDeg: 44, windFactor: 0.5, spinFactor: 1.4 },
  { id: 'SW', name: 'Sand Wedge', shortName: 'SW', maxDistance: 22, loftDeg: 52, windFactor: 0.4, spinFactor: 1.5 },
  { id: 'PT', name: 'Putter', shortName: 'PT', maxDistance: 15, loftDeg: 0, windFactor: 0, spinFactor: 0.2, isPutter: true },
];

export function selectBestClub(distanceToPin: number, surface: string): ClubSpec {
  if (surface === 'green') return CLUBS.find((c) => c.id === 'PT')!;
  if (surface === 'bunker') return CLUBS.find((c) => c.id === 'SW')!;
  const nonPutters = CLUBS.filter((c) => !c.isPutter).reverse();
  for (const club of nonPutters) {
    if (club.maxDistance >= distanceToPin * 0.92) return club;
  }
  return CLUBS[0];
}
