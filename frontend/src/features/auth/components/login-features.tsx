const icons = {
  'Giá cước': <path d="M3 7h18v11H3zM7 7v11M11 7v11M15 7v11M12 7V3M8 3h8" />,
  'Lịch tàu': <path d="M4 5.5h16V20H4zM4 10h16M8 3v4M16 3v4M8.5 15l2.3 2.2 4.4-4.4" />,
  'Cảng biển': <><circle cx="12" cy="4.8" r="2.2" /><path d="M12 7v14M8 10.5h8M4 13.5c.4 4.6 3.6 7.5 8 7.5s7.6-2.900 8-7.5M2.500 15.500 4 13.500l2 1.500M21.500 15.500 20 13.500l-2 1.500" /></>,
};

export function LoginFeatures() {
  return <div className="login-features">{Object.entries(icons).map(([label, shape]) => <div key={label}>
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{shape}</svg>
    <span>{label}</span>
  </div>)}</div>;
}
