'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import type { RouteUiLanguage } from '@/lib/seo/route-locale';
import { ApplinCarreirasLogo, type ApplinLogoProps } from './ApplinCarreirasLogo';

export interface LogoProps extends React.SVGProps<SVGSVGElement> {
  variant?: 'applin' | 'curriculos' | 'carreira' | 'stacked' | 'icon' | 'badge-navy' | 'badge-white';
  locale?: RouteUiLanguage;
  theme?: 'light' | 'dark' | 'auto';
}

export function Logo({
  variant = 'stacked',
  locale: _locale,
  theme = 'auto',
  className,
  ...props
}: LogoProps) {
  const logoVariant: ApplinLogoProps['variant'] =
    variant === 'icon'
      ? 'icon'
      : variant === 'badge-navy'
      ? 'badge-navy'
      : variant === 'badge-white'
      ? 'badge-white'
      : 'stacked';

  return (
    <ApplinCarreirasLogo
      variant={logoVariant}
      theme={theme}
      className={cn('h-10 w-auto', className)}
      {...props}
    />
  );
}

export default Logo;
