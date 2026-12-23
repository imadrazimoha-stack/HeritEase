import React from 'react';

interface LogoProps {
  className?: string;
}

/**
 * HeritEase architectural temple-arch emblem matching the design system.
 */
export const BrandMark: React.FC<LogoProps> = ({ className = 'w-9 h-9' }) => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect
      x="1.5"
      y="1.5"
      width="37"
      height="37"
      rx="8"
      fill="#1B4D38"
      stroke="#C49A45"
      strokeWidth="1.5"
    />
    {/* Dome & finial */}
    <path
      d="M20 7V9.5M14.5 14C14.5 11.2 17 9.5 20 9.5C23 9.5 25.5 11.2 25.5 14H14.5Z"
      stroke="#F8F1E3"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Pillars & Mughal/Heritage arch */}
    <path
      d="M11 30H29M13 17V30M27 17V30M16.5 30V22.5C16.5 20.5 18.1 19 20 19C21.9 19 23.5 20.5 23.5 22.5V30"
      stroke="#C49A45"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M11 16.5H29"
      stroke="#F8F1E3"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Subtle architectural monument silhouette watermark used behind cream sections.
 */
export const CreamSketchWatermark: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <svg
    viewBox="0 0 800 320"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <g stroke="#123D2B" strokeOpacity="0.06" strokeWidth="1.4">
      {/* Central dome silhouette */}
      <path d="M400 28V48M360 110C360 72 380 50 400 48C420 50 440 72 440 110" />
      <rect x="330" y="110" width="140" height="170" />
      <path d="M372 280V195C372 172 385 158 400 158C415 158 428 172 428 195V280" />
      {/* Side minarets */}
      <path d="M270 85V280M290 85V280M265 140H295M265 200H295" />
      <path d="M510 85V280M530 85V280M505 140H535M505 200H535" />
      {/* Temple shikhara silhouette */}
      <path d="M120 280L148 115L172 78L196 115L224 280" />
      <path d="M138 180H206M144 148H200M130 220H214" />
      {/* Right palace pavilions */}
      <path d="M580 280V165H690V280M605 165C605 145 620 135 635 135C650 135 665 145 665 165" />
      <path d="M60 280H740" />
    </g>
  </svg>
);

/**
 * Dark Indian monument skyline silhouette used inside the pre-footer CTA banner.
 */
export const MonumentSilhouetteSkyline: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <svg
    viewBox="0 0 1440 180"
    fill="none"
    preserveAspectRatio="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M0 180V152H64V125L80 100L96 125V152H135V115C135 103 148 95 160 95C172 95 185 103 185 115V152H235V72L245 48L255 72V152H310V118H390V98C390 85 405 74 420 74C435 74 450 85 450 98V118H505V152H565V105L582 70L598 105V152H660V92H690V64C690 44 705 32 720 26C735 32 750 44 750 64V92H780V152H835V82L844 45L853 82V152H925V120H995V94L1014 68L1034 94V120H1085V152H1145V98C1145 86 1160 76 1175 76C1190 76 1205 86 1205 98V152H1270V74L1285 40L1300 74V152H1370V118H1440V180H0Z"
      fill="#0A2419"
      fillOpacity="0.65"
    />
  </svg>
);
