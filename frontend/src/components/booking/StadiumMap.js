import React from 'react';

const StadiumMap = ({ activeSection, onSelectSection, hoveredSection, onHoverSection, availableSections }) => {
  const findSection = (name) =>
    availableSections.find((s) => s.section_name.toLowerCase().includes(name.toLowerCase()));

  const isAvailable = (name) => findSection(name);

  const getFill = (name, isVip = false) => {
    const matched = findSection(name);
    if (!matched) return { fill: '#f3f4f6', stroke: '#e5e7eb', opacity: 0.5 };
    const active = activeSection?.toLowerCase().includes(name.toLowerCase());
    const hovered = hoveredSection?.toLowerCase().includes(name.toLowerCase());
    if (isVip) {
      if (active) return { fill: '#D4A017', stroke: '#b08010', opacity: 1 };
      if (hovered) return { fill: '#e8c04a', stroke: '#b08010', opacity: 1 };
      return { fill: '#fff8e1', stroke: '#D4A017', opacity: 1 };
    }
    if (active) return { fill: '#2E7D32', stroke: '#1B5E20', opacity: 1 };
    if (hovered) return { fill: '#4caf50', stroke: '#1B5E20', opacity: 1 };
    return { fill: '#e8f5e9', stroke: '#2E7D32', opacity: 1 };
  };

  const handleClick = (name) => {
    const sec = findSection(name);
    if (sec) onSelectSection(sec);
  };

  const standProps = (name) => {
    const style = getFill(name);
    return {
      fill: style.fill,
      stroke: style.stroke,
      opacity: style.opacity,
      strokeWidth: 2,
      cursor: isAvailable(name) ? 'pointer' : 'not-allowed',
      onClick: () => handleClick(name),
      onMouseEnter: () => { if (findSection(name)) onHoverSection(findSection(name).section_name); },
      onMouseLeave: () => onHoverSection(null),
      style: { transition: 'all 0.2s ease' },
    };
  };

  const vipStyle = getFill('VIP', true);

  return (
    <svg viewBox="0 0 400 400" className="fp-stadium-map-svg" aria-label="Stadium seating map">
      <rect x="135" y="135" width="130" height="130" fill="#2E7D32" stroke="#1B5E20" strokeWidth="2" rx="4" />
      <rect x="145" y="145" width="110" height="110" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
      <line x1="200" y1="145" x2="200" y2="255" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
      <circle cx="200" cy="200" r="20" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
      <circle cx="200" cy="200" r="2" fill="rgba(255,255,255,0.8)" />

      <path d="M 110 100 L 290 100 L 260 125 L 140 125 Z" {...standProps('North')} />
      <text x="200" y="90" textAnchor="middle" fill="#9CA3AF" fontSize="9" fontWeight="700">NORTH</text>

      <path d="M 110 300 L 290 300 L 260 275 L 140 275 Z" {...standProps('South')} />
      <text x="200" y="318" textAnchor="middle" fill="#9CA3AF" fontSize="9" fontWeight="700">SOUTH</text>

      <path d="M 80 120 L 120 140 L 120 260 L 80 280 Z" {...standProps('West')} />
      <path d="M 320 120 L 280 140 L 280 260 L 320 280 Z" {...standProps('East')} />

      <rect x="150" y="145" width="45" height="15" rx="2"
        fill={vipStyle.fill} stroke={vipStyle.stroke} strokeWidth={2}
        cursor={isAvailable('VIP') ? 'pointer' : 'not-allowed'}
        onClick={() => handleClick('VIP')}
        onMouseEnter={() => { if (findSection('VIP')) onHoverSection(findSection('VIP').section_name); }}
        onMouseLeave={() => onHoverSection(null)}
      />
      <rect x="205" y="145" width="45" height="15" rx="2"
        fill={vipStyle.fill} stroke={vipStyle.stroke} strokeWidth={2}
        cursor={isAvailable('VIP') ? 'pointer' : 'not-allowed'}
        onClick={() => handleClick('VIP')}
        onMouseEnter={() => { if (findSection('VIP')) onHoverSection(findSection('VIP').section_name); }}
        onMouseLeave={() => onHoverSection(null)}
      />
      <text x="200" y="155" textAnchor="middle" fill="#7a5c00" fontSize="8" fontWeight="800">VIP</text>
    </svg>
  );
};

export default StadiumMap;
