/**
 * Sports utility mappings and helpers for FIFA World Cup 2030 Ticketing.
 */

export const getFlagUrl = (teamName) => {
  if (!teamName) return 'https://flagcdn.com/w80/un.png';

  const cleanName = teamName.trim().toLowerCase();

  const mapping = {
    spain: 'es',
    portugal: 'pt',
    morocco: 'ma',
    argentina: 'ar',
    uruguay: 'uy',
    paraguay: 'py',
    france: 'fr',
    germany: 'de',
    brazil: 'br',
    england: 'gb-eng',
    italy: 'it',
    senegal: 'sn',
    usa: 'us',
    mexico: 'mx',
    canada: 'ca',
    japan: 'jp',
    'south korea': 'kr',
    australia: 'au',
    netherlands: 'nl',
    croatia: 'hr',
    belgium: 'be',
  };

  const code = mapping[cleanName];
  if (code) {
    if (code === 'gb-eng') return 'https://flagcdn.com/w80/gb-eng.png';
    return `https://flagcdn.com/w80/${code}.png`;
  }

  return 'https://flagcdn.com/w80/un.png';
};

export const STADIUM_HERO =
  'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1920&q=80';

export const STADIUM_IMAGES = {
  default:
    'https://images.unsplash.com/photo-1459865274684-93cd3be53d40?auto=format&fit=crop&w=1200&q=80',
  bernabeu:
    'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1200&q=80',
  casablanca:
    'https://images.unsplash.com/photo-1577223625816-7546f13df0d1?auto=format&fit=crop&w=1200&q=80',
  lisbon:
    'https://images.unsplash.com/photo-1560272564-c83b66b1ad12?auto=format&fit=crop&w=1200&q=80',
};

export const getStadiumImage = (stadiumName) => {
  const name = stadiumName?.toLowerCase() || '';
  if (name.includes('bernabéu') || name.includes('bernabeu') || name.includes('madrid')) {
    return STADIUM_IMAGES.bernabeu;
  }
  if (name.includes('casablanca') || name.includes('hassan')) {
    return STADIUM_IMAGES.casablanca;
  }
  if (name.includes('lisbon') || name.includes('portugal')) {
    return STADIUM_IMAGES.lisbon;
  }
  return STADIUM_IMAGES.default;
};

export const getStageLabel = (stage) => {
  const labels = {
    group_stage: 'Group Stage',
    round_of_16: 'Round of 16',
    quarter_finals: 'Quarter Finals',
    semi_finals: 'Semi Finals',
    final: 'Final',
  };
  return labels[stage] || stage?.replace(/_/g, ' ');
};

export const getMatchStatus = (matchDate, matchTime) => {
  if (!matchDate) return 'scheduled';
  const now = new Date();
  const kickoff = new Date(`${matchDate}T${matchTime || '00:00'}`);
  const diff = kickoff - now;
  if (diff < 0) return 'completed';
  if (diff < 2 * 60 * 60 * 1000) return 'live_soon';
  return 'scheduled';
};
