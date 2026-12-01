import React from 'react';
import { Team } from '../data/mplData';

interface TeamLogoProps {
  team?: Team | { id?: string; name?: string; logo?: string; shortName?: string; color?: string } | null;
  className?: string;
  size?: number;
}

export const TeamLogo: React.FC<TeamLogoProps> = ({ team, className = 'w-7 h-7', size }) => {
  if (!team) return null;

  const teamId = (team.id || '').toLowerCase();
  const shortName = (team.shortName || '').toUpperCase();
  const name = (team.name || '').toLowerCase();

  const style = size ? { width: size, height: size } : undefined;

  if (team.logo && (team.logo.startsWith('data:image/') || team.logo.startsWith('http') || team.logo.startsWith('/'))) {
    return (
      <img
        src={team.logo}
        alt={`${team.name || shortName} logo`}
        className={`${className} object-contain rounded-md`}
        style={style}
      />
    );
  }

  // 1. TEAM LIQUID ID (TLID - Official dark navy shield with white stallion head silhouette & cyan accents)
  if (teamId.includes('tlid') || teamId.includes('liquid') || shortName === 'TLID' || name.includes('liquid')) {
    return (
      <svg viewBox="0 0 120 120" className={`${className} inline-block select-none filter drop-shadow-md`} style={style}>
        <defs>
          <linearGradient id="tl-bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0a2a4a"/>
            <stop offset="100%" stopColor="#051626"/>
          </linearGradient>
          <linearGradient id="tl-gold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8"/>
            <stop offset="100%" stopColor="#0284c7"/>
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="18" fill="url(#tl-bg)"/>
        <path d="M60 14 L102 26 L102 68 C102 92 60 108 60 108 C60 108 18 92 18 68 L18 26 Z" fill="#08233e" stroke="url(#tl-gold)" strokeWidth="3"/>
        <path d="M42 90 C38 80 38 64 44 52 C48 44 56 34 70 28 C69 33 66 37 62 40 C74 38 82 42 88 50 C84 51 80 51 75 50 C82 56 84 63 83 71 C80 70 76 70 72 71 C77 78 75 84 70 91 C62 87 56 82 52 76 C49 80 45 86 42 90 Z" fill="#ffffff"/>
        <path d="M52 36 C55 43 54 50 48 57" stroke="#0284c7" strokeWidth="3.5" strokeLinecap="round" fill="none"/>
        <path d="M59 45 C62 52 61 59 56 66" stroke="#0284c7" strokeWidth="3.5" strokeLinecap="round" fill="none"/>
        <circle cx="70" cy="54" r="3.5" fill="#0a2a4a"/>
      </svg>
    );
  }

  // 2. NAVI (Natus Vincere - Official iconic bright yellow square tile with black geometric NAVI)
  if (teamId.includes('navi') || shortName === 'NAVI' || name.includes('navi')) {
    return (
      <svg viewBox="0 0 120 120" className={`${className} inline-block select-none filter drop-shadow-md`} style={style}>
        <rect width="120" height="120" rx="18" fill="#FFE200"/>
        <g transform="translate(14, 25)">
          <path d="M4 56 L15 14 L25 14 L14 56 Z" fill="#121212"/>
          <polygon points="21,14 36,56 27,56 16,21" fill="#121212"/>
          <path d="M29 14 L39 14 L28 56 L18 56 Z" fill="#121212"/>
          <polygon points="46,14 33,56 42,56 45,45 57,45 55,56 64,56" fill="#121212"/>
          <polygon points="47,38 55,38 51,24" fill="#FFE200"/>
          <polygon points="62,14 71,14 70,36 78,14 87,14 75,56 66,56" fill="#121212"/>
          <polygon points="86,14 96,14 85,56 75,56" fill="#121212"/>
          <polygon points="0,38 96,38 95,43 0,43" fill="#FFE200"/>
        </g>
        <text x="60" y="105" fontFamily="'Arial Black', 'Impact', sans-serif" fontWeight="900" fontSize="11" fill="#121212" textAnchor="middle" letterSpacing="2">NATUS VINCERE</text>
      </svg>
    );
  }

  // 3. ALTER EGO ESPORTS (AE - Official dark shield, red horns, cyber mask & ALTER EGO text)
  if (teamId.includes('ae') || teamId.includes('alter') || shortName === 'AE' || name.includes('alter')) {
    return (
      <svg viewBox="0 0 120 120" className={`${className} inline-block select-none filter drop-shadow-md`} style={style}>
        <defs>
          <linearGradient id="ae-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#25161c"/>
            <stop offset="100%" stopColor="#110d10"/>
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="18" fill="url(#ae-grad)"/>
        <path d="M60 12 L98 28 L98 70 C98 94 60 110 60 110 C60 110 22 94 22 70 L22 28 Z" fill="#181116" stroke="#f43f5e" strokeWidth="2.5"/>
        <path d="M36 36 C40 24 50 22 52 30 C48 37 40 43 34 50 Z" fill="#e11d48"/>
        <path d="M84 36 C80 24 70 22 68 30 C72 37 80 43 86 50 Z" fill="#e11d48"/>
        <path d="M38 46 C38 40 82 40 82 46 C84 64 74 80 60 88 C46 80 36 64 38 46 Z" fill="#f8fafc"/>
        <polygon points="44,55 54,60 52,64 42,59" fill="#120c10"/>
        <polygon points="76,55 66,60 68,64 78,59" fill="#120c10"/>
        <polygon points="56,74 64,74 60,82" fill="#e11d48"/>
        <rect x="24" y="92" width="72" height="15" rx="3" fill="#e11d48"/>
        <text x="60" y="103" fontFamily="'Arial Black', sans-serif" fontWeight="900" fontSize="8.5" fill="#ffffff" textAnchor="middle" letterSpacing="1">ALTER EGO</text>
      </svg>
    );
  }

  // 4. BIGETRON BY VIT (BTR - Official red shield, robot skull, cyber visor & BIGETRON text)
  if (teamId.includes('btr') || teamId.includes('bigetron') || shortName === 'BTR' || name.includes('bigetron')) {
    return (
      <svg viewBox="0 0 120 120" className={`${className} inline-block select-none filter drop-shadow-md`} style={style}>
        <defs>
          <linearGradient id="btr-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#991b1b"/>
            <stop offset="100%" stopColor="#450a0a"/>
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="18" fill="url(#btr-grad)"/>
        <path d="M60 14 L98 28 L98 72 C98 94 60 108 60 108 C60 108 22 94 22 72 L22 28 Z" fill="#881337" stroke="#f43f5e" strokeWidth="2.5"/>
        <polygon points="26,40 36,36 36,48" fill="#ffffff"/>
        <polygon points="94,40 84,36 84,48" fill="#ffffff"/>
        <path d="M36 44 C36 32 46 26 60 26 C74 26 84 32 84 44 L86 64 C86 78 74 88 60 88 C46 88 34 78 34 64 Z" fill="#e11d48" stroke="#ffffff" strokeWidth="2.5"/>
        <rect x="42" y="48" width="36" height="12" rx="3" fill="#ffffff"/>
        <rect x="46" y="51" width="28" height="6" rx="2" fill="#0284c7"/>
        <line x1="52" y1="72" x2="52" y2="80" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round"/>
        <line x1="60" y1="72" x2="60" y2="80" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round"/>
        <line x1="68" y1="72" x2="68" y2="80" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round"/>
        <rect x="30" y="93" width="60" height="14" rx="3" fill="#ffffff"/>
        <text x="60" y="103" fontFamily="'Arial Black', sans-serif" fontWeight="900" fontSize="9" fill="#881337" textAnchor="middle" letterSpacing="1.5">BIGETRON</text>
      </svg>
    );
  }

  // 5. EVOS (Official blue roaring White Tiger crest & EVOS text)
  if (teamId.includes('evos') || shortName === 'EVOS' || name.includes('evos')) {
    return (
      <svg viewBox="0 0 120 120" className={`${className} inline-block select-none filter drop-shadow-md`} style={style}>
        <defs>
          <linearGradient id="evos-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1e3a8a"/>
            <stop offset="100%" stopColor="#0f172a"/>
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="18" fill="url(#evos-grad)"/>
        <circle cx="60" cy="56" r="46" fill="#0f1e3d" stroke="#38bdf8" strokeWidth="3"/>
        <path d="M34 38 C38 26 52 28 60 32 C68 26 82 26 86 38 C90 50 88 68 80 80 C72 90 60 92 50 88 C40 82 32 60 34 38 Z" fill="#ffffff"/>
        <polygon points="36,30 46,38 36,44" fill="#1e3a8a"/>
        <polygon points="84,30 74,38 84,44" fill="#1e3a8a"/>
        <path d="M60 36 L60 50" stroke="#1e3a8a" strokeWidth="4.5" strokeLinecap="round"/>
        <path d="M48 42 L40 52" stroke="#1e3a8a" strokeWidth="4" strokeLinecap="round"/>
        <path d="M72 42 L80 52" stroke="#1e3a8a" strokeWidth="4" strokeLinecap="round"/>
        <polygon points="46,56 54,58 50,63" fill="#0284c7"/>
        <polygon points="74,56 66,58 70,63" fill="#0284c7"/>
        <polygon points="55,68 65,68 60,75" fill="#1e3a8a"/>
        <polygon points="50,76 54,83 58,76" fill="#f8fafc"/>
        <polygon points="70,76 66,83 62,76" fill="#f8fafc"/>
        <text x="60" y="106" fontFamily="'Arial Black', sans-serif" fontWeight="900" fontSize="10" fill="#38bdf8" textAnchor="middle" letterSpacing="2">EVOS</text>
      </svg>
    );
  }

  // 6. ONIC (Fnatic ONIC - Official sharp golden porcupine quills)
  if (teamId.includes('onic') || shortName === 'ONIC' || name.includes('onic')) {
    return (
      <svg viewBox="0 0 120 120" className={`${className} inline-block select-none filter drop-shadow-md`} style={style}>
        <rect width="120" height="120" rx="18" fill="#141416"/>
        <circle cx="60" cy="56" r="46" fill="#1e1e24" stroke="#facc15" strokeWidth="3"/>
        <path d="M92 56 C86 44 72 32 50 30 C55 37 53 44 46 48 C55 50 60 55 58 62 C65 60 74 62 76 70 C69 74 62 76 53 74 C67 86 81 82 92 56 Z" fill="#facc15"/>
        <polygon points="68,52 78,50 76,56" fill="#141416"/>
        <polygon points="34,70 48,54 43,54 55,36 39,56 46,56" fill="#fef08a"/>
        <text x="60" y="106" fontFamily="'Arial Black', sans-serif" fontWeight="900" fontSize="10" fill="#facc15" textAnchor="middle" letterSpacing="2">ONIC</text>
      </svg>
    );
  }

  // 7. DEWA UNITED (Poseidon trident & wings)
  if (teamId.includes('dewa') || shortName === 'DEWA' || name.includes('dewa')) {
    return (
      <svg viewBox="0 0 120 120" className={`${className} inline-block select-none filter drop-shadow-md`} style={style}>
        <rect width="120" height="120" rx="18" fill="#0f172a"/>
        <path d="M60 14 L98 28 L98 72 C98 94 60 108 60 108 C60 108 22 94 22 72 L22 28 Z" fill="#1e293b" stroke="#f59e0b" strokeWidth="2.5"/>
        <path d="M28 48 C36 36 50 40 54 54 C45 54 36 60 30 68 C32 58 30 52 28 48 Z" fill="#ffffff"/>
        <path d="M92 48 C84 36 70 40 66 54 C75 54 84 60 90 68 C88 58 90 52 92 48 Z" fill="#ffffff"/>
        <path d="M60 26 L60 88" stroke="#f59e0b" strokeWidth="4.5" strokeLinecap="round"/>
        <path d="M48 38 C52 52 68 52 72 38" stroke="#f59e0b" strokeWidth="4" fill="none" strokeLinecap="round"/>
        <polygon points="60,20 55,30 65,30" fill="#f59e0b"/>
        <polygon points="48,32 44,42 52,42" fill="#f59e0b"/>
        <polygon points="72,32 68,42 76,42" fill="#f59e0b"/>
        <text x="60" y="103" fontFamily="'Arial Black', sans-serif" fontWeight="900" fontSize="8" fill="#f59e0b" textAnchor="middle" letterSpacing="1">DEWA UNITED</text>
      </svg>
    );
  }

  // 8. RRQ HOSHI (Royal Golden Crown & RRQ King Banner)
  if (teamId.includes('rrq') || shortName === 'RRQ' || name.includes('rrq')) {
    return (
      <svg viewBox="0 0 120 120" className={`${className} inline-block select-none filter drop-shadow-md`} style={style}>
        <defs>
          <linearGradient id="rrq-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#291e10"/>
            <stop offset="100%" stopColor="#150f08"/>
          </linearGradient>
          <linearGradient id="gold-fill" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fbbf24"/>
            <stop offset="100%" stopColor="#d97706"/>
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="18" fill="url(#rrq-grad)"/>
        <circle cx="60" cy="56" r="46" fill="#1c1917" stroke="#f59e0b" strokeWidth="3"/>
        <polygon points="32,60 38,32 52,48 60,24 68,48 82,32 88,60" fill="url(#gold-fill)" stroke="#ffffff" strokeWidth="1.5"/>
        <circle cx="38" cy="32" r="3.5" fill="#ffffff"/>
        <circle cx="60" cy="24" r="4" fill="#ffffff"/>
        <circle cx="82" cy="32" r="3.5" fill="#ffffff"/>
        <rect x="30" y="60" width="60" height="16" rx="3" fill="url(#gold-fill)"/>
        <text x="60" y="72" fontFamily="'Arial Black', sans-serif" fontWeight="900" fontSize="12" fill="#1c1917" textAnchor="middle" letterSpacing="1">RRQ</text>
        <polygon points="42,76 78,76 60,90" fill="url(#gold-fill)"/>
        <text x="60" y="106" fontFamily="'Arial Black', sans-serif" fontWeight="900" fontSize="9" fill="#f59e0b" textAnchor="middle" letterSpacing="1.5">HOSHI</text>
      </svg>
    );
  }

  // 9. GEEK FAM (Crossed swords & shield)
  if (teamId.includes('geek') || shortName === 'GEEK' || name.includes('geek')) {
    return (
      <svg viewBox="0 0 120 120" className={`${className} inline-block select-none filter drop-shadow-md`} style={style}>
        <rect width="120" height="120" rx="18" fill="#3b0707"/>
        <circle cx="60" cy="56" r="46" fill="#1f0a0a" stroke="#ef4444" strokeWidth="3"/>
        <line x1="32" y1="32" x2="88" y2="88" stroke="#ffffff" strokeWidth="6" strokeLinecap="round"/>
        <line x1="88" y1="32" x2="32" y2="88" stroke="#ffffff" strokeWidth="6" strokeLinecap="round"/>
        <line x1="42" y1="32" x2="32" y2="42" stroke="#fbbf24" strokeWidth="4.5" strokeLinecap="round"/>
        <line x1="78" y1="32" x2="88" y2="42" stroke="#fbbf24" strokeWidth="4.5" strokeLinecap="round"/>
        <polygon points="60,42 76,54 72,76 60,86 48,76 44,54" fill="#18181b" stroke="#fbbf24" strokeWidth="2.5"/>
        <text x="60" y="66" fontFamily="'Arial Black', sans-serif" fontWeight="900" fontSize="10" fill="#ffffff" textAnchor="middle">GEEK</text>
        <text x="60" y="106" fontFamily="'Arial Black', sans-serif" fontWeight="900" fontSize="9" fill="#ef4444" textAnchor="middle" letterSpacing="2">FAM</text>
      </svg>
    );
  }

  // 10. REBELLION (Cyan bull)
  if (teamId.includes('rbl') || teamId.includes('rebellion') || shortName === 'RBL' || name.includes('rebellion')) {
    return (
      <svg viewBox="0 0 120 120" className={`${className} inline-block select-none filter drop-shadow-md`} style={style}>
        <rect width="120" height="120" rx="18" fill="#032030"/>
        <circle cx="60" cy="56" r="46" fill="#082f49" stroke="#38bdf8" strokeWidth="3"/>
        <path d="M28 40 C34 24 52 28 55 42 C43 42 34 50 28 60 Z" fill="#38bdf8"/>
        <path d="M92 40 C86 24 68 28 65 42 C77 42 86 50 92 60 Z" fill="#38bdf8"/>
        <polygon points="60,38 80,56 74,84 60,94 46,84 40,56" fill="#ffffff"/>
        <polygon points="50,58 58,64 53,66" fill="#0284c7"/>
        <polygon points="70,58 62,64 67,66" fill="#0284c7"/>
        <ellipse cx="60" cy="80" rx="9" ry="6" fill="#082f49"/>
        <text x="60" y="106" fontFamily="'Arial Black', sans-serif" fontWeight="900" fontSize="9" fill="#38bdf8" textAnchor="middle" letterSpacing="1">REBELLION</text>
      </svg>
    );
  }

  // Fallback emblem with initials
  return (
    <svg viewBox="0 0 100 100" className={`${className} inline-block select-none filter drop-shadow-md`} style={style}>
      <polygon points="50,8 88,26 88,68 50,92 12,68 12,26" fill="#1e293b" stroke="#f59e0b" strokeWidth="3" />
      <text x="50" y="58" fontSize="18" fontWeight="900" fontFamily="sans-serif" fill="#f59e0b" textAnchor="middle">
        {shortName.substring(0, 4) || 'MPL'}
      </text>
    </svg>
  );
};

interface TeamLogoAssetProps {
  logo?: string;
  alt?: string;
  className?: string;
}

export const TeamLogoAsset: React.FC<TeamLogoAssetProps> = ({ logo, alt = 'Logo tim', className = '' }) => {
  if (!logo) return null;

  if (logo.startsWith('data:image/') || logo.startsWith('http') || logo.startsWith('/')) {
    return <img src={logo} alt={alt} className={`object-contain rounded-md ${className}`} />;
  }

  // Map known emojis or text to TeamLogo component
  const altLower = (alt || '').toLowerCase();
  let pseudoTeam: { id: string; shortName?: string; name?: string } | null = null;

  if (logo === '🐎' || altLower.includes('liquid') || altLower.includes('tlid')) {
    pseudoTeam = { id: 'tlid', shortName: 'TLID', name: 'Team Liquid ID' };
  } else if (altLower.includes('navi') || altLower.includes('natus')) {
    pseudoTeam = { id: 'navi', shortName: 'NAVI', name: 'NAVI' };
  } else if (logo === '🛡️' || altLower.includes('alter') || altLower.includes('ae')) {
    pseudoTeam = { id: 'ae', shortName: 'AE', name: 'Alter Ego' };
  } else if (logo === '🤖' || altLower.includes('bigetron') || altLower.includes('btr')) {
    pseudoTeam = { id: 'btr', shortName: 'BTR', name: 'Bigetron by VIT' };
  } else if (logo === '🐯' || altLower.includes('evos')) {
    pseudoTeam = { id: 'evos', shortName: 'EVOS', name: 'EVOS' };
  } else if (logo === '⚡' && altLower.includes('onic')) {
    pseudoTeam = { id: 'onic', shortName: 'ONIC', name: 'ONIC' };
  } else if (logo === '🔱' || altLower.includes('dewa')) {
    pseudoTeam = { id: 'dewa', shortName: 'DEWA', name: 'Dewa United' };
  } else if (logo === '👑' || altLower.includes('rrq')) {
    pseudoTeam = { id: 'rrq', shortName: 'RRQ', name: 'RRQ Hoshi' };
  } else if (logo === '⚔️' || altLower.includes('geek')) {
    pseudoTeam = { id: 'geek', shortName: 'GEEK', name: 'Geek Fam' };
  } else if (altLower.includes('rebellion') || altLower.includes('rbl')) {
    pseudoTeam = { id: 'rbl', shortName: 'RBL', name: 'Rebellion' };
  }

  if (pseudoTeam) {
    return <TeamLogo team={pseudoTeam} className={className} />;
  }

  return <>{logo}</>;
};
