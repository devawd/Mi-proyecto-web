import { TopBar } from '../components/Layout/TopBar';
import { Card } from '../components/UI/Card';
import { Save, Building2, Bell, Shield, Database, Palette } from 'lucide-react';
import { downloadText, notify } from '../lib/actions';
import { apiFetch, useApi } from '../lib/api';

export function Settings() {
  const { data: company } = useApi('/api/settings/company', {
    name: 'Bonanza S.A.',
    ruc: '20123456789',
    address: 'Av. Los Lácteos 123, Lima, Perú',
    phone: '+51 1 234-5678',
    email: 'contacto@bonanza.pe',
  });
  const { data: notifications } = useApi('/api/settings/notifications', {
    lowStock: true,
    expiredProducts: true,
    dailySales: true,
    production: true,
    aiRecommendations: true,
  });

  const saveChanges = async () => {
    const inputs = Array.from(document.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input, select'));
    const snapshot = inputs.reduce<Record<string, string | boolean>>((values, input, index) => {
      const key = input.id || input.getAttribute('name') || `campo_${index + 1}`;
      values[key] = input instanceof HTMLInputElement && input.type === 'checkbox' ? input.checked : input.value;
      return values;
    }, {});
    await apiFetch('/api/settings/company', {
      method: 'PUT',
      body: JSON.stringify({
        name: snapshot.companyName,
        ruc: snapshot.ruc,
        address: snapshot.address,
        phone: snapshot.phone,
        email: snapshot.email,
      }),
    });
    await apiFetch('/api/settings/notifications', {
      method: 'PUT',
      body: JSON.stringify({
        lowStock: snapshot.lowStock,
        expiredProducts: snapshot.expiredProducts,
        dailySales: snapshot.dailySales,
        production: snapshot.productionNotifications,
        aiRecommendations: snapshot.aiRecommendations,
      }),
    });
    localStorage.setItem('bonanza_settings', JSON.stringify(snapshot));
    notify('Cambios guardados en MySQL.');
  };

  const createBackup = async () => {
    const backupResult = await apiFetch<{ id: number }>('/api/backups', {
      method: 'POST',
      body: JSON.stringify({ frequency: 'Diario', location: 'backup-bonanza.json' }),
    });
    const backup = {
      id: backupResult.id,
      createdAt: new Date().toISOString(),
      company,
      notifications,
      settings: localStorage.getItem('bonanza_settings'),
    };
    downloadText('backup-bonanza.json', JSON.stringify(backup, null, 2), 'application/json;charset=utf-8');
    notify('Backup registrado en MySQL y descargado.');
  };

  const restoreDefaults = () => {
    if (!window.confirm('¿Restaurar valores predeterminados?')) return;
    localStorage.removeItem('bonanza_settings');
    window.location.reload();
  };

  return (
    <div className="flex-1 bg-[#FAFBFC]">
      <TopBar title="Configuración del Sistema" subtitle="Ajustes y preferencias" />

      <div className="p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Settings */}
          <div className="lg:col-span-2 space-y-6">
            {/* Company Info */}
            <Card title="Información de Empresa" subtitle="Datos corporativos">
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#1A1A1A] mb-2">
                      Nombre de Empresa
                    </label>
                    <input
                      name="companyName"
                      type="text"
                      key={company.name}
                      defaultValue={company.name}
                      className="w-full px-4 py-2 bg-[#F8F9FA] border border-[#E9ECEF] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D8DE]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#1A1A1A] mb-2">
                      RUC
                    </label>
                    <input
                      name="ruc"
                      type="text"
                      key={company.ruc}
                      defaultValue={company.ruc}
                      className="w-full px-4 py-2 bg-[#F8F9FA] border border-[#E9ECEF] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D8DE]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#1A1A1A] mb-2">
                    Dirección
                  </label>
                  <input
                    name="address"
                    type="text"
                    key={company.address}
                    defaultValue={company.address}
                    className="w-full px-4 py-2 bg-[#F8F9FA] border border-[#E9ECEF] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D8DE]"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#1A1A1A] mb-2">
                      Teléfono
                    </label>
                    <input
                      name="phone"
                      type="text"
                      key={company.phone}
                      defaultValue={company.phone}
                      className="w-full px-4 py-2 bg-[#F8F9FA] border border-[#E9ECEF] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D8DE]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#1A1A1A] mb-2">
                      Email
                    </label>
                    <input
                      name="email"
                      type="email"
                      key={company.email}
                      defaultValue={company.email}
                      className="w-full px-4 py-2 bg-[#F8F9FA] border border-[#E9ECEF] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D8DE]"
                    />
                  </div>
                </div>
              </div>
            </Card>

            {/* Inventory Settings */}
            <Card title="Configuración de Inventario" subtitle="Parámetros de stock">
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#1A1A1A] mb-2">
                      Nivel de Stock Crítico (%)
                    </label>
                    <input
                      type="number"
                      defaultValue="20"
                      className="w-full px-4 py-2 bg-[#F8F9FA] border border-[#E9ECEF] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D8DE]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#1A1A1A] mb-2">
                      Nivel de Stock Bajo (%)
                    </label>
                    <input
                      type="number"
                      defaultValue="40"
                      className="w-full px-4 py-2 bg-[#F8F9FA] border border-[#E9ECEF] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D8DE]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#1A1A1A] mb-2">
                    Días de Alerta de Vencimiento
                  </label>
                  <input
                    type="number"
                    defaultValue="7"
                    className="w-full px-4 py-2 bg-[#F8F9FA] border border-[#E9ECEF] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D8DE]"
                  />
                  <p className="text-xs text-[#6C757D] mt-1">Alertar productos próximos a vencer</p>
                </div>

                <div className="flex items-center gap-2">
                  <input type="checkbox" id="auto-reorder" defaultChecked className="rounded accent-[#A7D8DE]" />
                  <label htmlFor="auto-reorder" className="text-sm text-[#1A1A1A]">
                    Activar reorden automático de productos
                  </label>
                </div>
              </div>
            </Card>

            {/* Security */}
            <Card title="Seguridad" subtitle="Configuración de seguridad del sistema">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="2fa" defaultChecked className="rounded accent-[#A7D8DE]" />
                  <label htmlFor="2fa" className="text-sm text-[#1A1A1A]">
                    Autenticación de dos factores (2FA)
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <input type="checkbox" id="session" defaultChecked className="rounded accent-[#A7D8DE]" />
                  <label htmlFor="session" className="text-sm text-[#1A1A1A]">
                    Cerrar sesión automática después de inactividad
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#1A1A1A] mb-2">
                    Tiempo de sesión (minutos)
                  </label>
                  <input
                    type="number"
                    defaultValue="30"
                    className="w-full px-4 py-2 bg-[#F8F9FA] border border-[#E9ECEF] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D8DE]"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input type="checkbox" id="audit" defaultChecked className="rounded accent-[#A7D8DE]" />
                  <label htmlFor="audit" className="text-sm text-[#1A1A1A]">
                    Registro de auditoría de actividades
                  </label>
                </div>
              </div>
            </Card>
          </div>

          {/* Side Panel */}
          <div className="space-y-6">
            {/* Notifications */}
            <Card title="Notificaciones" subtitle="Alertas del sistema">
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-[#F8F9FA] rounded-lg">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-[#6C757D]" />
                    <span className="text-sm text-[#1A1A1A]">Stock Bajo</span>
                  </div>
                  <input name="lowStock" type="checkbox" defaultChecked={Boolean(notifications.lowStock)} className="rounded accent-[#A7D8DE]" />
                </div>

                <div className="flex items-center justify-between p-3 bg-[#F8F9FA] rounded-lg">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-[#6C757D]" />
                    <span className="text-sm text-[#1A1A1A]">Productos Vencidos</span>
                  </div>
                  <input name="expiredProducts" type="checkbox" defaultChecked={Boolean(notifications.expiredProducts)} className="rounded accent-[#A7D8DE]" />
                </div>

                <div className="flex items-center justify-between p-3 bg-[#F8F9FA] rounded-lg">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-[#6C757D]" />
                    <span className="text-sm text-[#1A1A1A]">Ventas Diarias</span>
                  </div>
                  <input name="dailySales" type="checkbox" defaultChecked={Boolean(notifications.dailySales)} className="rounded accent-[#A7D8DE]" />
                </div>

                <div className="flex items-center justify-between p-3 bg-[#F8F9FA] rounded-lg">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-[#6C757D]" />
                    <span className="text-sm text-[#1A1A1A]">Producción</span>
                  </div>
                  <input name="productionNotifications" type="checkbox" defaultChecked={Boolean(notifications.production)} className="rounded accent-[#A7D8DE]" />
                </div>

                <div className="flex items-center justify-between p-3 bg-[#F8F9FA] rounded-lg">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-[#6C757D]" />
                    <span className="text-sm text-[#1A1A1A]">Recomendaciones IA</span>
                  </div>
                  <input name="aiRecommendations" type="checkbox" defaultChecked={Boolean(notifications.aiRecommendations)} className="rounded accent-[#A7D8DE]" />
                </div>
              </div>
            </Card>

            {/* Backup */}
            <Card title="Respaldo y Mantenimiento" subtitle="Copia de seguridad">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#1A1A1A] mb-2">
                    Frecuencia de Backup
                  </label>
                  <select className="w-full px-4 py-2 bg-[#F8F9FA] border border-[#E9ECEF] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D8DE]">
                    <option>Diario</option>
                    <option>Semanal</option>
                    <option>Mensual</option>
                  </select>
                </div>

                <div>
                  <p className="text-sm text-[#6C757D] mb-2">Último backup:</p>
                  <p className="text-sm font-medium text-[#1A1A1A]">2026-05-10 02:00 AM</p>
                </div>

                <button onClick={createBackup} className="w-full py-2 border border-[#E9ECEF] rounded-lg hover:bg-[#F8F9FA] transition-colors flex items-center justify-center gap-2">
                  <Database className="w-4 h-4" />
                  <span className="text-sm">Crear Backup Ahora</span>
                </button>
              </div>
            </Card>

            {/* Actions */}
            <div className="space-y-3">
              <button onClick={saveChanges} className="w-full py-3 bg-[#A7D8DE] text-[#1A1A1A] rounded-lg hover:bg-[#8BC7CE] transition-colors flex items-center justify-center gap-2">
                <Save className="w-5 h-5" />
                Guardar Cambios
              </button>
              <button onClick={restoreDefaults} className="w-full py-3 border border-[#E9ECEF] text-[#6C757D] rounded-lg hover:bg-[#F8F9FA] transition-colors">
                Restaurar Valores Predeterminados
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
