import {
  LayoutDashboard,
  Package,
  Factory,
  ShoppingCart,
  FileText,
  Brain,
  Users,
  Settings,
  Bell,
  LogOut,
  ChevronDown
} from 'lucide-react';
import { useState } from 'react';

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  onLogout: () => void;
}

export function Sidebar({ currentPage, onNavigate, onLogout }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'inventory', label: 'Inventario', icon: Package },
    { id: 'production', label: 'Producción', icon: Factory },
    { id: 'sales', label: 'Ventas', icon: ShoppingCart },
    { id: 'reports', label: 'Reportes', icon: FileText },
    { id: 'ai', label: 'Inteligencia Artificial', icon: Brain },
    { id: 'users', label: 'Usuarios', icon: Users },
    { id: 'settings', label: 'Configuración', icon: Settings },
  ];

  return (
    <div className={`${isCollapsed ? 'w-20' : 'w-64'} bg-white border-r border-[#E9ECEF] h-screen flex flex-col transition-all duration-300`}>
      {/* Logo */}
      <div className="p-6 border-b border-[#E9ECEF]">
        <div className="flex items-center justify-between">
          {!isCollapsed && (
            <div>
              <h1 className="font-bold text-2xl text-[#1A1A1A]">Bonanza</h1>
              <p className="text-xs text-[#6C757D] mt-1">Sistema ERP</p>
            </div>
          )}
          {isCollapsed && (
            <div className="text-2xl font-bold text-[#A7D8DE]">B</div>
          )}
        </div>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <div className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  isActive
                    ? 'bg-[#D4EEF1] text-[#1A1A1A]'
                    : 'text-[#6C757D] hover:bg-[#F8F9FA] hover:text-[#1A1A1A]'
                }`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {!isCollapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </div>
      </nav>

      {/* User Section */}
      <div className="p-4 border-t border-[#E9ECEF]">
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="w-full mb-3 px-4 py-2 border border-[#E9ECEF] rounded-lg text-[#6C757D] hover:bg-[#F8F9FA] transition-colors flex items-center justify-center gap-2"
        >
          <ChevronDown className={`w-4 h-4 transition-transform ${isCollapsed ? '-rotate-90' : 'rotate-90'}`} />
          {!isCollapsed && <span className="text-sm">Contraer menú</span>}
        </button>

        <div className={`flex items-center gap-3 ${isCollapsed ? 'justify-center' : ''}`}>
          <div className="w-10 h-10 rounded-full bg-[#FFE89C] flex items-center justify-center">
            <span className="font-semibold text-[#1A1A1A]">AD</span>
          </div>
          {!isCollapsed && (
            <div className="flex-1">
              <p className="font-medium text-sm text-[#1A1A1A]">Admin</p>
              <p className="text-xs text-[#6C757D]">Administrador</p>
            </div>
          )}
        </div>
        <button
          onClick={onLogout}
          className={`w-full mt-3 px-4 py-2 rounded-lg text-[#6C757D] hover:bg-red-50 hover:text-red-700 transition-colors flex items-center ${isCollapsed ? 'justify-center' : 'gap-2'}`}
        >
          <LogOut className="w-4 h-4" />
          {!isCollapsed && <span className="text-sm">Cerrar sesión</span>}
        </button>
      </div>
    </div>
  );
}
