/** Same colours as the seeded placeholder logos (backend/scripts/generate_logos.py). */
const colors: Record<string, string> = {
  ONE: '#0C3264', MSC: '#154371', EMC: '#1E547E', 'CMA CGM': '#27658B', TSL: '#307698', IAL: '#3987A5', WHL: '#4234B2', YML: '#4B45BF',
  SML: '#5456CC', NSS: '#5D67D9', KMTC: '#66786E', SNK: '#6F897B', COSCO: '#143688', MSK: '#1D4795', SNL: '#2658A2',
};

export function CarrierBadge({ code, size = 'md' }: { code: string; size?: 'sm' | 'md' | 'lg' }) {
  return <span className={`carrier-badge carrier-badge-${size}`} style={{ background: colors[code] || '#143161' }}>{code === 'CMA CGM' ? 'CMA' : code}</span>;
}
