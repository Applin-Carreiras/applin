'use client';

import React from 'react';

export interface ApplinLogoProps extends React.SVGProps<SVGSVGElement> {
  variant?: 'stacked' | 'icon' | 'badge-navy' | 'badge-white';
  theme?: 'light' | 'dark' | 'auto';
  className?: string;
}

/**
 * Applin Carreiras — Identidade Visual Oficial 2.0
 * Pure Vector Component (Zero External Fonts, Zero Artifacts, Zero Layout Shift).
 * Foco exclusivo no lockup vertical oficial (nome em cima e em baixo) e no ícone/badges.
 */
export function ApplinCarreirasLogo({
  variant = 'stacked',
  theme = 'light',
  className = '',
  ...props
}: ApplinLogoProps) {
  // Brand Color Constants
  const NAVY = '#0A2540';
  const RED = '#BA2221';
  const WHITE = '#FFFFFF';

  const isDark = theme === 'dark';
  const primaryTextColor = isDark ? WHITE : NAVY;

  // 1. Ícone isolado (a ■)
  if (variant === 'icon') {
    return (
      <svg
        viewBox="0 0 512 512"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Applin Carreiras — Ícone"
        className={className}
        {...props}
      >
        <g fill={primaryTextColor}>
          <g transform="translate(70.06, 381.73) scale(0.237010, -0.237010)">
            <path d="M419 -18Q313 -18 231.5 16.5Q150 51 103.5 120.5Q57 190 57 295Q57 392 99.5 455.5Q142 519 217 554.5Q292 590 398 590H593V656Q593 746 544.5 798.5Q496 851 398 851Q322 851 268 817.5Q214 784 195 726H65Q87 836 170.5 913Q254 990 398 990Q546 990 635.5 908.5Q725 827 725 683V235Q725 158 732 108.5Q739 59 759 0H632Q615 47 608.5 96.5Q602 146 601 202Q557 92 488 37Q419 -18 419 -18ZM443 118Q517 118 559 175.5Q601 233 601 329V465H422Q337 465 292.5 423.5Q248 382 248 304Q248 226 295.5 172Q343 118 443 118Z" />
          </g>
        </g>
        <rect x="360.63" y="313.95" width="67.78" height="67.78" rx="2.0" fill={RED} />
      </svg>
    );
  }

  // 2. Avatares e Badges Sociais (Squircle 512x512)
  if (variant === 'badge-navy' || variant === 'badge-white') {
    const isNavyBadge = variant === 'badge-navy';
    const bgCol = isNavyBadge ? NAVY : WHITE;
    const textCol = isNavyBadge ? WHITE : NAVY;

    return (
      <svg
        viewBox="0 0 512 512"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Applin Carreiras — Avatar"
        className={className}
        {...props}
      >
        <rect width="512" height="512" rx="115" fill={bgCol} />
        {!isNavyBadge && <rect width="512" height="512" rx="115" fill="none" stroke="#E2E8F0" strokeWidth="8" />}
        <g fill={textCol}>
          <g transform="translate(70.06, 381.73) scale(0.237010, -0.237010)">
            <path d="M419 -18Q313 -18 231.5 16.5Q150 51 103.5 120.5Q57 190 57 295Q57 392 99.5 455.5Q142 519 217 554.5Q292 590 398 590H593V656Q593 746 544.5 798.5Q496 851 398 851Q322 851 268 817.5Q214 784 195 726H65Q87 836 170.5 913Q254 990 398 990Q546 990 635.5 908.5Q725 827 725 683V235Q725 158 732 108.5Q739 59 759 0H632Q615 47 608.5 96.5Q602 146 601 202Q557 92 488 37Q419 -18 419 -18ZM443 118Q517 118 559 175.5Q601 233 601 329V465H422Q337 465 292.5 423.5Q248 382 248 304Q248 226 295.5 172Q343 118 443 118Z" />
          </g>
        </g>
        <rect x="360.63" y="313.95" width="67.78" height="67.78" rx="2.0" fill={RED} />
      </svg>
    );
  }

  // 3. Logo Oficial em Bloco (Nome em cima e em baixo — Default)
  return (
    <svg
      viewBox="0 0 1000 460"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Applin Carreiras"
      className={className}
      {...props}
    >
      <g fill={primaryTextColor}>
        {/* 'a' */}
        <g transform="translate(51.73, 264.00) scale(0.145119, -0.145119)">
          <path d="M419 -18Q313 -18 231.5 16.5Q150 51 103.5 120.5Q57 190 57 295Q57 392 99.5 455.5Q142 519 217 554.5Q292 590 398 590H593V656Q593 746 544.5 798.5Q496 851 398 851Q322 851 268 817.5Q214 784 195 726H65Q87 836 170.5 913Q254 990 398 990Q546 990 635.5 908.5Q725 827 725 683V235Q725 158 732 108.5Q739 59 759 0H632Q615 47 608.5 96.5Q602 146 601 202Q557 92 488 37Q419 -18 419 -18ZM443 118Q517 118 559 175.5Q601 233 601 329V465H422Q337 465 292.5 423.5Q248 382 248 304Q248 226 295.5 172Q343 118 443 118Z" />
        </g>
        {/* 'p' 1 */}
        <g transform="translate(227.18, 264.00) scale(0.145119, -0.145119)">
          <path d="M440 0V195Q485 91 556.5 36.5Q628 -18 738 -18Q885 -18 976.5 90Q1068 198 1068 393Q1068 565 977 671.5Q886 778 741 778Q631 778 558.5 724Q486 670 440 568V1056H96V-418H440V0ZM582 379Q582 278 626.5 214Q671 150 756 150Q840 150 886.5 213.5Q933 277 933 380Q933 481 886.5 545.5Q840 610 756 610Q671 610 626.5 545.5Q582 481 582 379Z" />
        </g>
        {/* 'p' 2 */}
        <g transform="translate(414.65, 264.00) scale(0.145119, -0.145119)">
          <path d="M440 0V195Q485 91 556.5 36.5Q628 -18 738 -18Q885 -18 976.5 90Q1068 198 1068 393Q1068 565 977 671.5Q886 778 741 778Q631 778 558.5 724Q486 670 440 568V1056H96V-418H440V0ZM582 379Q582 278 626.5 214Q671 150 756 150Q840 150 886.5 213.5Q933 277 933 380Q933 481 886.5 545.5Q840 610 756 610Q671 610 626.5 545.5Q582 481 582 379Z" />
        </g>
        {/* 'l' */}
        <g transform="translate(602.13, 264.00) scale(0.145119, -0.145119)">
          <path d="M440 1490V0H96V1490Z" />
        </g>
        {/* 'i' */}
        <g transform="translate(685.70, 264.00) scale(0.145119, -0.145119)">
          <path d="M96 0V1056H440V0ZM267 1159Q184 1159 131.0 1208.0Q78 1257 78 1333Q78 1409 131.0 1457.5Q184 1506 267 1506Q350 1506 403.5 1457.5Q457 1409 457 1333Q457 1257 403.5 1208.0Q350 1159 267 1159Z" />
        </g>
        {/* 'n' */}
        <g transform="translate(769.27, 264.00) scale(0.145119, -0.145119)">
          <path d="M440 573Q483 674 554 726Q625 778 732 778Q876 778 966.5 675.5Q1057 573 1057 395V0H713V385Q713 486 673.5 548Q634 610 551 610Q466 610 426 548Q386 486 386 385V0H96V1056H440V573Z" />
        </g>

        {/* CARREIRAS (Tracking & Optical Alignment) */}
        {/* 'C' */}
        <g transform="translate(56.12, 413.47) scale(0.046141, -0.046141)">
          <path d="M795 212Q1062 212 1166 480L1423 383Q1340 179 1179.5 79.5Q1019 -20 795 -20Q485 -20 284.5 186.5Q84 393 84 705Q84 1017 284.5 1223.5Q485 1430 795 1430Q1021 1430 1181 1330.5Q1341 1231 1423 1027L1166 930Q1062 1198 795 1198Q583 1198 444 1059.5Q305 921 305 705Q305 489 444 350.5Q583 212 795 212Z" />
        </g>
        {/* 'A' */}
        <g transform="translate(157.02, 413.47) scale(0.046141, -0.046141)">
          <path d="M738 0L92 1409H354L738 522L1122 1409H1384L738 0ZM277 483L405 799H1071L1199 483H277Z" />
        </g>
        {/* 'R' */}
        <g transform="translate(256.09, 413.47) scale(0.046141, -0.046141)">
          <path d="M137 0V1409H788Q976 1409 1083.5 1324Q1191 1239 1191 1087Q1191 965 1107 888.5Q1023 812 879 780L1250 0H972L645 744H403V0H137ZM403 977H763Q847 977 887.5 1011.5Q928 1046 928 1106Q928 1166 887.5 1200.5Q847 1235 763 1235H403V977Z" />
        </g>
        {/* 'R' */}
        <g transform="translate(351.35, 413.47) scale(0.046141, -0.046141)">
          <path d="M137 0V1409H788Q976 1409 1083.5 1324Q1191 1239 1191 1087Q1191 965 1107 888.5Q1023 812 879 780L1250 0H972L645 744H403V0H137ZM403 977H763Q847 977 887.5 1011.5Q928 1046 928 1106Q928 1166 887.5 1200.5Q847 1235 763 1235H403V977Z" />
        </g>
        {/* 'E' */}
        <g transform="translate(446.62, 413.47) scale(0.046141, -0.046141)">
          <path d="M137 0V1409H1149V1177H403V834H1067V602H403V232H1149V0H137Z" />
        </g>
        {/* 'I' */}
        <g transform="translate(534.81, 413.47) scale(0.046141, -0.046141)">
          <path d="M137 0V1409H403V0H137Z" />
        </g>
        {/* 'R' */}
        <g transform="translate(583.67, 413.47) scale(0.046141, -0.046141)">
          <path d="M137 0V1409H788Q976 1409 1083.5 1324Q1191 1239 1191 1087Q1191 965 1107 888.5Q1023 812 879 780L1250 0H972L645 744H403V0H137ZM403 977H763Q847 977 887.5 1011.5Q928 1046 928 1106Q928 1166 887.5 1200.5Q847 1235 763 1235H403V977Z" />
        </g>
        {/* 'A' */}
        <g transform="translate(682.74, 413.47) scale(0.046141, -0.046141)">
          <path d="M738 0L92 1409H354L738 522L1122 1409H1384L738 0ZM277 483L405 799H1071L1199 483H277Z" />
        </g>
        {/* 'S' */}
        <g transform="translate(785.45, 413.47) scale(0.046141, -0.046141)">
          <path d="M673 212Q888 212 990.5 321.5Q1093 431 1093 605Q1093 762 1002 856.5Q911 951 727 997L552 1040Q431 1070 373 1118.5Q315 1167 315 1243Q315 1319 373.5 1362.5Q432 1406 544 1406Q673 1406 756 1357Q839 1308 877 1213L1110 1285Q1053 1445 925 1537.5Q797 1630 600 1630Q385 1630 282.5 1520.5Q180 1411 180 1237Q180 1080 271 985.5Q362 891 546 845L721 802Q842 772 900 723.5Q958 675 958 599Q958 523 899.5 479.5Q841 436 729 436Q600 436 517 485Q434 534 396 629L163 557Q220 397 348 304.5Q476 212 673 212Z" />
        </g>
      </g>

      {/* Quadrado Vermelho Carmim alinhado perfeitamente à direita do 'n' e na base de CARREIRAS */}
      <rect x="904.30" y="377.77" width="35.70" height="35.70" rx="1.5" fill={RED} />
    </svg>
  );
}

export default ApplinCarreirasLogo;
