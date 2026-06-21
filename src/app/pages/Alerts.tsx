import { TopBar } from '../components/Layout/TopBar';
import { Card } from '../components/UI/Card';
import { AlertTriangle, XCircle, CheckCircle, Info, Bell, TrendingUp, Package, Calendar } from 'lucide-react';
import { useEffect, useState } from 'react';
import { notify } from '../lib/actions';
import { apiFetch, useApi } from '../lib/api';

const fallbackAlerts = [
  {
    id: 1,
    type: 'critical',
    title: 'Stock Crítico - Leche Entera',
    description: 'El nivel de stock ha descendido por debajo del mínimo crítico (45/100 unidades)',
    action: 'Reabastecer inmediatamente. Pedido sugerido: 150 unidades',
    time: 'Hace 5 minutos',
    category: 'Inventario'
  },
  {
    id: 2,
    type: 'critical',
    title: 'Producto Próximo a Vencer',
    description: 'Helado Chocolate vence en 5 días (2026-05-15) - Stock: 95 unidades',
    action: 'Aplicar promoción 20% descuento o programar producción reducida',
    time: 'Hace 15 minutos',
    category: 'Inventario'
  },
  {
    id: 3,
    type: 'warning',
    title: 'Stock Bajo - Queso Fresco',
    description: 'Stock actual 85 unidades, mínimo recomendado: 100 unidades',
    action: 'Considerar reabastecimiento en 2-3 días',
    time: 'Hace 1 hora',
    category: 'Inventario'
  },
  {
    id: 4,
    type: 'info',
    title: 'Alta Demanda Prevista - Yogurt Natural',
    description: 'La IA predice un aumento del 35% en demanda para este fin de semana',
    action: 'Aumentar producción en 40% (200 unidades adicionales)',
    time: 'Hace 2 horas',
    category: 'IA'
  },
  {
    id: 5,
    type: 'success',
    title: 'Lote de Producción Completado',
    description: 'Lote L-245 (Yogurt Natural 500 unidades) completado con éxito',
    action: 'Actualizado automáticamente en inventario',
    time: 'Hace 3 horas',
    category: 'Producción'
  },
  {
    id: 6,
    type: 'warning',
    title: 'Meta de Ventas Mensual',
    description: 'Ventas actuales: S/ 58,000. Meta: S/ 70,000 (82.8% alcanzado)',
    action: 'Promover productos de alta rotación para alcanzar meta',
    time: 'Hace 4 horas',
    category: 'Ventas'
  },
  {
    id: 7,
    type: 'info',
    title: 'Optimización de Producción',
    description: 'La IA recomienda producir Queso Mozzarella los martes (15% más eficiente)',
    action: 'Reprogramar próximo lote para el martes',
    time: 'Hace 5 horas',
    category: 'IA'
  },
  {
    id: 8,
    type: 'critical',
    title: 'Temperatura de Almacenamiento',
    description: 'Cámara frigorífica #2 registró 8°C (máximo permitido: 4°C)',
    action: 'Verificar sistema de refrigeración inmediatamente',
    time: 'Hace 6 horas',
    category: 'Sistema'
  },
];

const getAlertIcon = (type: string) => {
  switch (type) {
    case 'critical':
      return <XCircle className="w-6 h-6" />;
    case 'warning':
      return <AlertTriangle className="w-6 h-6" />;
    case 'success':
      return <CheckCircle className="w-6 h-6" />;
    case 'info':
      return <Info className="w-6 h-6" />;
    default:
      return <Bell className="w-6 h-6" />;
  }
};

const getAlertStyle = (type: string) => {
  switch (type) {
    case 'critical':
      return 'bg-red-50 border-red-200';
    case 'warning':
      return 'bg-yellow-50 border-yellow-200';
    case 'success':
      return 'bg-green-50 border-green-200';
    case 'info':
      return 'bg-blue-50 border-blue-200';
    default:
      return 'bg-gray-50 border-gray-200';
  }
};

const getAlertIconColor = (type: string) => {
  switch (type) {
    case 'critical':
      return 'text-red-600';
    case 'warning':
      return 'text-yellow-600';
    case 'success':
      return 'text-green-600';
    case 'info':
      return 'text-blue-600';
    default:
      return 'text-gray-600';
  }
};

const getCategoryColor = (category: string) => {
  switch (category) {
    case 'Inventario':
      return 'bg-purple-100 text-purple-800';
    case 'Producción':
      return 'bg-blue-100 text-blue-800';
    case 'Ventas':
      return 'bg-green-100 text-green-800';
    case 'IA':
      return 'bg-orange-100 text-orange-800';
    case 'Sistema':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export function Alerts() {
  const { data: apiAlerts } = useApi('/api/alerts', fallbackAlerts);
  const [alerts, setAlerts] = useState(fallbackAlerts);
  const [filter, setFilter] = useState<'all' | 'critical' | 'warning' | 'info'>('all');
  const visibleAlerts = filter === 'all' ? alerts : alerts.filter((alert) => alert.type === filter);

  useEffect(() => {
    setAlerts(apiAlerts);
  }, [apiAlerts]);

  const dismissAlert = async (id: number) => {
    await apiFetch(`/api/alerts/${id}`, { method: 'DELETE' });
    setAlerts((current) => current.filter((alert) => alert.id !== id));
    notify('Alerta marcada como leída en MySQL.');
  };

  const criticalCount = alerts.filter(a => a.type === 'critical').length;
  const warningCount = alerts.filter(a => a.type === 'warning').length;
  const infoCount = alerts.filter(a => a.type === 'info').length;

  return (
    <div className="flex-1 bg-[#FAFBFC]">
      <TopBar title="Alertas Inteligentes" subtitle="Notificaciones y recomendaciones del sistema" />

      <div className="p-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-xl border border-[#E9ECEF] p-6">
            <p className="text-sm text-[#6C757D] mb-1">Total Alertas</p>
            <p className="text-3xl font-semibold text-[#1A1A1A]">{alerts.length}</p>
          </div>
          <div className="bg-white rounded-xl border border-[#E9ECEF] p-6">
            <p className="text-sm text-[#6C757D] mb-1">Críticas</p>
            <p className="text-3xl font-semibold text-red-600">{criticalCount}</p>
          </div>
          <div className="bg-white rounded-xl border border-[#E9ECEF] p-6">
            <p className="text-sm text-[#6C757D] mb-1">Advertencias</p>
            <p className="text-3xl font-semibold text-yellow-600">{warningCount}</p>
          </div>
          <div className="bg-white rounded-xl border border-[#E9ECEF] p-6">
            <p className="text-sm text-[#6C757D] mb-1">Informativas</p>
            <p className="text-3xl font-semibold text-blue-600">{infoCount}</p>
          </div>
        </div>

        {/* Alerts List */}
        <Card
          title="Todas las Alertas"
          subtitle="Notificaciones recientes del sistema"
          headerAction={
            <div className="flex gap-2">
              <button onClick={() => setFilter(filter === 'all' ? 'critical' : filter === 'critical' ? 'warning' : filter === 'warning' ? 'info' : 'all')} className="px-4 py-2 border border-[#E9ECEF] rounded-lg hover:bg-[#F8F9FA] transition-colors text-sm">
                {filter === 'all' ? 'Filtrar' : filter === 'critical' ? 'Críticas' : filter === 'warning' ? 'Advertencias' : 'Informativas'}
              </button>
              <button onClick={async () => { await apiFetch('/api/alerts/read-all', { method: 'PATCH' }); setAlerts([]); notify('Todas las alertas fueron marcadas como leídas en MySQL.'); }} className="px-4 py-2 border border-[#E9ECEF] rounded-lg hover:bg-[#F8F9FA] transition-colors text-sm">
                Marcar como Leídas
              </button>
            </div>
          }
        >
          <div className="space-y-4">
            {visibleAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`border rounded-lg p-5 ${getAlertStyle(alert.type)}`}
              >
                <div className="flex items-start gap-4">
                  <div className={`flex-shrink-0 ${getAlertIconColor(alert.type)}`}>
                    {getAlertIcon(alert.type)}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-[#1A1A1A]">{alert.title}</h4>
                        <span className={`text-xs px-2 py-1 rounded-full ${getCategoryColor(alert.category)}`}>
                          {alert.category}
                        </span>
                      </div>
                      <span className="text-xs text-[#6C757D]">{alert.time}</span>
                    </div>

                    <p className="text-sm text-[#1A1A1A] mb-3">{alert.description}</p>

                    <div className="flex items-center gap-2 mb-3">
                      <TrendingUp className="w-4 h-4 text-[#6C757D]" />
                      <p className="text-sm font-medium text-[#1A1A1A]">
                        Acción recomendada: <span className="text-[#6C757D]">{alert.action}</span>
                      </p>
                    </div>

                    <div className="flex gap-2">
                      {alert.type === 'critical' || alert.type === 'warning' ? (
                        <>
                          <button onClick={() => notify(`Acción iniciada: ${alert.action}`)} className="px-4 py-2 bg-white border border-[#E9ECEF] rounded-lg text-sm hover:bg-[#F8F9FA] transition-colors">
                            Tomar Acción
                          </button>
                          <button onClick={() => notify(`${alert.title}\n\n${alert.description}\n\n${alert.action}`)} className="px-4 py-2 bg-white border border-[#E9ECEF] rounded-lg text-sm hover:bg-[#F8F9FA] transition-colors">
                            Ver Detalles
                          </button>
                          <button onClick={() => dismissAlert(alert.id)} className="px-4 py-2 bg-white border border-[#E9ECEF] rounded-lg text-sm hover:bg-[#F8F9FA] transition-colors">
                            Descartar
                          </button>
                        </>
                      ) : (
                        <button onClick={() => dismissAlert(alert.id)} className="px-4 py-2 bg-white border border-[#E9ECEF] rounded-lg text-sm hover:bg-[#F8F9FA] transition-colors">
                          Marcar como Leída
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
