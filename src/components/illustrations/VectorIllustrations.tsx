import React from 'react';

export const LoginCivicIllustration: React.FC<{ className?: string }> = ({ className = 'w-full h-auto' }) => (
  <svg viewBox="0 0 480 380" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    {/* Soft organic backdrop */}
    <circle cx="240" cy="195" r="158" fill="#bfeada" fillOpacity="0.45" />
    <circle cx="342" cy="106" r="54" fill="#ffddb8" fillOpacity="0.65" />
    <circle cx="116" cy="272" r="42" fill="#005341" fillOpacity="0.1" />

    {/* Neighborhood skyline silhouettes */}
    <path
      d="M52 292H428"
      stroke="#005341"
      strokeOpacity="0.22"
      strokeWidth="3"
      strokeLinecap="round"
    />
    {/* Left modest house */}
    <g transform="translate(76 184)">
      <path d="M8 42L52 10L96 42V108H8V42Z" fill="#ffffff" stroke="#005341" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M0 46L52 6L104 46" stroke="#006d56" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="38" y="64" width="28" height="44" rx="4" fill="#bfeada" stroke="#005341" strokeWidth="2" />
      <rect x="18" y="54" width="14" height="16" rx="2" fill="#e2f4ed" stroke="#005341" strokeWidth="1.8" />
    </g>

    {/* Right house */}
    <g transform="translate(302 194)">
      <path d="M8 38L48 8L88 38V98H8V38Z" fill="#ffffff" stroke="#3d6658" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M2 42L48 6L94 42" stroke="#8c4f00" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="24" y="56" width="24" height="42" rx="4" fill="#ffddb8" stroke="#6b3b00" strokeWidth="2" />
      <rect x="56" y="54" width="18" height="18" rx="3" fill="#bfeada" stroke="#005341" strokeWidth="1.8" />
    </g>

    {/* Center Floating Tablet / Verification Card */}
    <g transform="translate(154 78)">
      <rect x="6" y="10" width="172" height="222" rx="20" fill="#005341" fillOpacity="0.14" />
      <rect x="0" y="0" width="172" height="222" rx="20" fill="#ffffff" stroke="#005341" strokeWidth="2.8" />
      {/* Header bar */}
      <rect x="16" y="18" width="64" height="10" rx="5" fill="#005341" />
      <circle cx="144" cy="23" r="9" fill="#bfeada" />
      <path d="M140 23L143 26L149 20" stroke="#005341" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

      {/* AI Score Ring */}
      <circle cx="52" cy="76" r="26" fill="#f1f4f2" stroke="#bfeada" strokeWidth="6" />
      <path d="M52 50 A26 26 0 1 1 30 90" stroke="#005341" strokeWidth="6" strokeLinecap="round" />
      <text x="52" y="81" textAnchor="middle" fill="#005341" fontSize="14" fontWeight="800" fontFamily="Manrope, sans-serif">
        78
      </text>

      {/* SHAP Bars */}
      <rect x="90" y="56" width="64" height="8" rx="4" fill="#005341" />
      <rect x="90" y="72" width="48" height="8" rx="4" fill="#3d6658" />
      <rect x="90" y="88" width="32" height="8" rx="4" fill="#8c4f00" />

      {/* Photo thumbnail slots */}
      <rect x="16" y="120" width="42" height="34" rx="6" fill="#f1f4f2" stroke="#bec9c3" strokeWidth="1.5" />
      <circle cx="30" cy="133" r="4" fill="#006d56" />
      <path d="M20 148L31 138L40 145L47 140L54 148H20Z" fill="#3d6658" fillOpacity="0.6" />

      <rect x="65" y="120" width="42" height="34" rx="6" fill="#f1f4f2" stroke="#bec9c3" strokeWidth="1.5" />
      <rect x="76" y="128" width="20" height="18" rx="3" fill="#005341" fillOpacity="0.2" />

      <rect x="114" y="120" width="42" height="34" rx="6" fill="#f1f4f2" stroke="#bec9c3" strokeWidth="1.5" />
      <path d="M126 140L133 132L144 142" stroke="#8c4f00" strokeWidth="2" strokeLinecap="round" />

      {/* Verified CTA pill */}
      <rect x="16" y="170" width="140" height="32" rx="10" fill="#005341" />
      <rect x="34" y="182" width="76" height="8" rx="4" fill="#ffffff" fillOpacity="0.9" />
      <circle cx="136" cy="186" r="8" fill="#bfeada" />
      <path d="M132 186L135 189L140 183" stroke="#005341" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </g>

    {/* Floating Geotag Pin */}
    <g transform="translate(332 76)">
      <circle cx="24" cy="24" r="24" fill="#ffffff" stroke="#bec9c3" strokeWidth="1.5" />
      <path
        d="M24 11C18.5 11 14 15.5 14 21C14 28.5 24 37 24 37C24 37 34 28.5 34 21C34 15.5 29.5 11 24 11ZM24 24.5C22.1 24.5 20.5 22.9 20.5 21C20.5 19.1 22.1 17.5 24 17.5C25.9 17.5 27.5 19.1 27.5 21C27.5 22.9 25.9 24.5 24 24.5Z"
        fill="#005341"
      />
    </g>

    {/* Floating Privacy Shield */}
    <g transform="translate(94 94)">
      <circle cx="24" cy="24" r="24" fill="#ffffff" stroke="#bec9c3" strokeWidth="1.5" />
      <path
        d="M24 11L13 15.5V22.5C13 29.4 17.7 35.8 24 37.5C30.3 35.8 35 29.4 35 22.5V15.5L24 11Z"
        fill="#bfeada"
        stroke="#005341"
        strokeWidth="2"
      />
      <path d="M20 24L23 27L29 21" stroke="#005341" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </svg>
);

export const WelcomeHeroIllustration: React.FC<{ className?: string }> = ({ className = 'w-44 h-36' }) => (
  <svg viewBox="0 0 260 180" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <circle cx="145" cy="92" r="72" fill="#bfeada" fillOpacity="0.45" />
    <circle cx="72" cy="54" r="26" fill="#ffddb8" fillOpacity="0.7" />
    {/* Card board */}
    <rect x="44" y="34" width="166" height="114" rx="16" fill="#ffffff" stroke="#005341" strokeWidth="2.5" />
    <rect x="62" y="52" width="66" height="10" rx="5" fill="#005341" />
    <rect x="62" y="70" width="44" height="6" rx="3" fill="#bec9c3" />
    {/* Mini bar chart */}
    <rect x="64" y="106" width="16" height="26" rx="4" fill="#bfeada" />
    <rect x="88" y="92" width="16" height="40" rx="4" fill="#3d6658" />
    <rect x="112" y="82" width="16" height="50" rx="4" fill="#005341" />
    <rect x="136" y="98" width="16" height="34" rx="4" fill="#8c4f00" />
    {/* Verified badge */}
    <circle cx="178" cy="76" r="20" fill="#bfeada" stroke="#005341" strokeWidth="2" />
    <path d="M170 76L175 81L186 70" stroke="#005341" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    {/* Floating star sparkle */}
    <path d="M220 40L223 48L231 51L223 54L220 62L217 54L209 51L217 48L220 40Z" fill="#006d56" />
  </svg>
);

export const EmptyStateIllustration: React.FC<{ className?: string }> = ({ className = 'w-48 h-40' }) => (
  <svg viewBox="0 0 240 190" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <circle cx="120" cy="96" r="72" fill="#f1f4f2" />
    <circle cx="120" cy="96" r="52" fill="#bfeada" fillOpacity="0.45" />
    {/* Document folder */}
    <path
      d="M66 64C66 57.4 71.4 52 78 52H104L114 64H162C168.6 64 174 69.4 174 76V132C174 138.6 168.6 144 162 144H78C71.4 144 66 138.6 66 132V64Z"
      fill="#ffffff"
      stroke="#005341"
      strokeWidth="2.5"
    />
    <rect x="86" y="84" width="68" height="8" rx="4" fill="#e2e8f0" />
    <rect x="86" y="100" width="46" height="8" rx="4" fill="#e2e8f0" />
    {/* Magnifying glass */}
    <circle cx="156" cy="122" r="24" fill="#ffffff" stroke="#005341" strokeWidth="3" />
    <circle cx="156" cy="122" r="14" fill="#bfeada" fillOpacity="0.6" />
    <path d="M174 140L190 156" stroke="#005341" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M150 116L162 128M162 116L150 128" stroke="#6b3b00" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

export const EdukasiXaiIllustration: React.FC<{ className?: string }> = ({ className = 'w-full h-36' }) => (
  <svg viewBox="0 0 280 160" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <rect width="280" height="160" rx="16" fill="#f1f4f2" />
    <circle cx="64" cy="80" r="40" fill="#bfeada" fillOpacity="0.6" />
    <circle cx="64" cy="80" r="24" fill="#ffffff" stroke="#005341" strokeWidth="2.5" />
    <text x="64" y="86" textAnchor="middle" fill="#005341" fontSize="16" fontWeight="800" fontFamily="Manrope, sans-serif">
      AI
    </text>
    <path d="M106 80H134" stroke="#005341" strokeWidth="2.5" strokeDasharray="4 4" />
    <rect x="138" y="34" width="118" height="92" rx="12" fill="#ffffff" stroke="#bec9c3" strokeWidth="1.5" />
    <rect x="152" y="48" width="84" height="10" rx="5" fill="#005341" />
    <rect x="152" y="66" width="66" height="10" rx="5" fill="#006d56" />
    <rect x="152" y="84" width="46" height="10" rx="5" fill="#3d6658" />
    <rect x="152" y="102" width="32" height="10" rx="5" fill="#8c4f00" />
  </svg>
);

export const EdukasiFieldIllustration: React.FC<{ className?: string }> = ({ className = 'w-full h-36' }) => (
  <svg viewBox="0 0 280 160" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <rect width="280" height="160" rx="16" fill="#f1f4f2" />
    <g transform="translate(36 36)">
      <path d="M8 40L48 10L88 40V92H8V40Z" fill="#ffffff" stroke="#005341" strokeWidth="2.5" />
      <path d="M0 44L48 6L96 44" stroke="#006d56" strokeWidth="3.5" strokeLinecap="round" />
      <rect x="34" y="56" width="28" height="36" rx="4" fill="#bfeada" stroke="#005341" strokeWidth="2" />
    </g>
    <g transform="translate(152 38)">
      <rect x="0" y="0" width="90" height="84" rx="12" fill="#ffffff" stroke="#005341" strokeWidth="2" />
      <circle cx="45" cy="34" r="16" fill="#ffddb8" stroke="#6b3b00" strokeWidth="2" />
      <circle cx="45" cy="34" r="6" fill="#6b3b00" />
      <rect x="18" y="60" width="54" height="10" rx="5" fill="#005341" />
    </g>
  </svg>
);

export const EdukasiPrivacyIllustration: React.FC<{ className?: string }> = ({ className = 'w-full h-36' }) => (
  <svg viewBox="0 0 280 160" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <rect width="280" height="160" rx="16" fill="#f1f4f2" />
    <path
      d="M140 24L96 42V76C96 106 114.6 132.4 140 140C165.4 132.4 184 106 184 76V42L140 24Z"
      fill="#bfeada"
      stroke="#005341"
      strokeWidth="3"
    />
    <rect x="114" y="66" width="52" height="36" rx="8" fill="#ffffff" stroke="#005341" strokeWidth="2.5" />
    <path d="M126 66V58C126 50.3 132.3 44 140 44C147.7 44 154 50.3 154 58V66" stroke="#005341" strokeWidth="2.5" />
    <circle cx="140" cy="84" r="5" fill="#005341" />
  </svg>
);
