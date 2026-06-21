import { Bell, Search, Menu } from 'lucide-react';
import type React from 'react';
import { notify } from '../../lib/actions';

interface TopBarProps {
  title: string;
  subtitle?: string;
}

export function TopBar({ title, subtitle }: TopBarProps) {
  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const query = String(form.get('search') || '').trim();
    notify(query ? `Búsqueda global: ${query}` : 'Escribe un término para buscar en el sistema.');
  };

  return (
    <div className="bg-white border-b border-[#E9ECEF] px-8 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-[#1A1A1A]">{title}</h2>
          {subtitle && <p className="text-sm text-[#6C757D] mt-1">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-4">
          {/* Search */}
          <form className="relative" onSubmit={handleSearch}>
            <Search className="w-5 h-5 text-[#6C757D] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              name="search"
              type="text"
              placeholder="Buscar..."
              className="pl-10 pr-4 py-2 bg-[#F8F9FA] border border-[#E9ECEF] rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-[#A7D8DE]"
            />
          </form>

          {/* Notifications */}
          <button
            onClick={() => notify('Tienes 8 alertas activas. Abre la sección Alertas desde el menú lateral para revisarlas.')}
            className="relative p-2 hover:bg-[#F8F9FA] rounded-lg transition-colors"
          >
            <Bell className="w-5 h-5 text-[#6C757D]" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-[#DC3545] rounded-full"></span>
          </button>
        </div>
      </div>
    </div>
  );
}
