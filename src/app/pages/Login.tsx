import { LogIn, Mail, Lock } from 'lucide-react';
import { notify } from '../lib/actions';

interface LoginProps {
  onLogin: () => void;
}

export function Login({ onLogin }: LoginProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#D4EEF1] via-[#FFF4CC] to-[#FFFFFF] flex items-center justify-center p-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%231A1A1A' fill-opacity='0.1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}></div>
      </div>

      {/* Login Card */}
      <div className="relative bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-[#A7D8DE] to-[#FFE89C] rounded-2xl mb-4">
            <span className="text-3xl font-bold text-white">B</span>
          </div>
          <h1 className="text-3xl font-bold text-[#1A1A1A] mb-2">Bonanza S.A.</h1>
          <p className="text-[#6C757D]">Sistema Inteligente de Gestión Empresarial</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-[#1A1A1A] mb-2">
              Usuario
            </label>
            <div className="relative">
              <Mail className="w-5 h-5 text-[#6C757D] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="admin@bonanza.pe"
                defaultValue="admin"
                className="w-full pl-10 pr-4 py-3 bg-[#F8F9FA] border border-[#E9ECEF] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D8DE] focus:bg-white transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1A1A1A] mb-2">
              Contraseña
            </label>
            <div className="relative">
              <Lock className="w-5 h-5 text-[#6C757D] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                placeholder="••••••••"
                defaultValue="admin123"
                className="w-full pl-10 pr-4 py-3 bg-[#F8F9FA] border border-[#E9ECEF] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D8DE] focus:bg-white transition-all"
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 rounded accent-[#A7D8DE]" />
              <span className="text-sm text-[#6C757D]">Recordarme</span>
            </label>
            <button
              type="button"
              onClick={() => notify('Se envió una solicitud de recuperación al correo registrado.')}
              className="text-sm text-[#A7D8DE] hover:underline"
            >
              ¿Olvidaste tu contraseña?
            </button>
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-[#A7D8DE] to-[#8BC7CE] text-[#1A1A1A] py-3 rounded-lg font-medium hover:shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <LogIn className="w-5 h-5" />
            Iniciar Sesión
          </button>
        </form>

        {/* Footer */}
        <div className="mt-8 pt-6 border-t border-[#E9ECEF] text-center">
          <p className="text-sm text-[#6C757D]">
            © 2026 Bonanza S.A. - Productos Lácteos Premium
          </p>
        </div>
      </div>
    </div>
  );
}
