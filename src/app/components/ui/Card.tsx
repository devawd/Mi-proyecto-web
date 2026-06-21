import { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
  headerAction?: ReactNode;
}

export function Card({ children, className = '', title, subtitle, headerAction }: CardProps) {
  return (
    <div className={`bg-white rounded-xl border border-[#E9ECEF] shadow-sm ${className}`}>
      {(title || subtitle || headerAction) && (
        <div className="px-6 py-4 border-b border-[#E9ECEF] flex items-center justify-between">
          <div>
            {title && <h3 className="font-semibold text-[#1A1A1A]">{title}</h3>}
            {subtitle && <p className="text-sm text-[#6C757D] mt-1">{subtitle}</p>}
          </div>
          {headerAction && <div>{headerAction}</div>}
        </div>
      )}
      <div className="p-6">
        {children}
      </div>
    </div>
  );
}
