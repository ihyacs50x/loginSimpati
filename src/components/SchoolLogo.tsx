import { useState } from 'react';
import { Shield } from 'lucide-react';

interface SchoolLogoProps {
  className?: string;
}

export function SchoolLogo({ className = 'w-24 h-24' }: SchoolLogoProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`${className} rounded-full bg-school-primary/10 text-school-primary flex items-center justify-center shrink-0`}
        role="img"
        aria-label="Logo SMK Negeri 1 Murung Pudak"
      >
        <Shield className="w-1/2 h-1/2" aria-hidden="true" />
      </div>
    );
  }

  const logoSrc = `${import.meta.env.BASE_URL}assets/aistudio/logo_74aa6821.png`;

  return (
    <img
      src={logoSrc}
      alt="Logo SMK Negeri 1 Murung Pudak"
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`${className} object-contain shrink-0 select-none`}
    />
  );
}
