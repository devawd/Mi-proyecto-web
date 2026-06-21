import { ReactNode } from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  icon: LucideIcon;
  color?: 'blue' | 'yellow' | 'green' | 'red' | 'purple';
}

export function StatCard({ title, value, change, changeType = 'neutral', icon: Icon, color = 'blue' }: StatCardProps) {
  const colorClasses = {
    blue: 'bg-[#D4EEF1] text-[#A7D8DE]',
    yellow: 'bg-[#FFF4CC] text-[#FFE89C]',
    green: 'bg-green-100 text-green-600',
    red: 'bg-red-100 text-red-600',
    purple: 'bg-purple-100 text-purple-600',
  };

  const changeColorClasses = {
    positive: 'text-green-600',
    negative: 'text-red-600',
    neutral: 'text-[#6C757D]',
  };

  return (
    <div className="bg-white rounded-xl border border-[#E9ECEF] p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 rounded-lg ${colorClasses[color]} flex items-center justify-center`}>
          <Icon className="w-6 h-6" />
        </div>
        {change && (
          <span className={`text-sm font-medium ${changeColorClasses[changeType]}`}>
            {change}
          </span>
        )}
      </div>

      <div>
        <p className="text-sm text-[#6C757D] mb-1">{title}</p>
        <p className="text-2xl font-semibold text-[#1A1A1A]">{value}</p>
      </div>
    </div>
  );
}
