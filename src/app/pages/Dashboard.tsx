import { TopBar } from '../components/Layout/TopBar';
import { StatCard } from '../components/UI/StatCard';
import { Card } from '../components/UI/Card';
import {
  DollarSign,
  Package,
  AlertTriangle,
  ShoppingCart,
  Factory,
  TrendingUp,
  ArrowUp,
  ArrowDown,
  Clock
} from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useApi } from '../lib/api';

const fallbackSalesData = [
  { day: 'Lun', ventas: 4200 },
  { day: 'Mar', ventas: 3800 },
  { day: 'Mié', ventas: 5100 },
  { day: 'Jue', ventas: 4600 },
  { day: 'Vie', ventas: 6200 },
  { day: 'Sáb', ventas: 7800 },
  { day: 'Dom', ventas: 5500 },
];

const fallbackProductData = [
  { name: 'Yogurt Natural', value: 450, color: '#A7D8DE' },
  { name: 'Helado Artesanal', value: 320, color: '#FFE89C' },
  { name: 'Queso Fresco', value: 280, color: '#8BC34A' },
  { name: 'Mantequilla', value: 150, color: '#FF9800' },
];

const fallbackRecentActivity = [
  { id: 1, type: 'sale', message: 'Venta de 50 unidades de Yogurt', time: 'Hace 5 min', icon: ShoppingCart },
  { id: 2, type: 'alert', message: 'Stock bajo: Leche entera', time: 'Hace 12 min', icon: AlertTriangle },
  { id: 3, type: 'production', message: 'Lote #245 completado', time: 'Hace 25 min', icon: Factory },
  { id: 4, type: 'sale', message: 'Venta de 30 unidades de Helado', time: 'Hace 1 hora', icon: ShoppingCart },
];

export function Dashboard() {
  const { data: dashboard } = useApi('/api/dashboard', {
    summary: {
      dailySales: 12450,
      productsSold: 1234,
      criticalStock: 8,
      pendingOrders: 24,
    },
    salesData: fallbackSalesData,
    productData: fallbackProductData,
    recentActivity: fallbackRecentActivity,
  });
  const salesData = dashboard.salesData.length ? dashboard.salesData : fallbackSalesData;
  const productData = dashboard.productData.length ? dashboard.productData : fallbackProductData;
  const recentActivity = dashboard.recentActivity.length ? dashboard.recentActivity : fallbackRecentActivity;

  return (
    <div className="flex-1 bg-[#FAFBFC]">
      <TopBar title="Dashboard" subtitle="Vista general del sistema" />

      <div className="p-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Ventas del Día"
            value={`S/ ${Number(dashboard.summary.dailySales).toLocaleString('es-PE')}`}
            change="+12.5%"
            changeType="positive"
            icon={DollarSign}
            color="blue"
          />
          <StatCard
            title="Productos Vendidos"
            value={Number(dashboard.summary.productsSold).toLocaleString('es-PE')}
            change="+8.2%"
            changeType="positive"
            icon={Package}
            color="yellow"
          />
          <StatCard
            title="Stock Crítico"
            value={String(dashboard.summary.criticalStock)}
            change="-3"
            changeType="negative"
            icon={AlertTriangle}
            color="red"
          />
          <StatCard
            title="Pedidos Pendientes"
            value={String(dashboard.summary.pendingOrders)}
            change="+5"
            changeType="neutral"
            icon={ShoppingCart}
            color="green"
          />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Sales Chart */}
          <Card title="Ventas Semanales" subtitle="Últimos 7 días">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E9ECEF" />
                <XAxis dataKey="day" stroke="#6C757D" />
                <YAxis stroke="#6C757D" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E9ECEF',
                    borderRadius: '8px'
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="ventas"
                  stroke="#A7D8DE"
                  strokeWidth={3}
                  dot={{ fill: '#A7D8DE', r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          {/* Products Chart */}
          <Card title="Productos Más Vendidos" subtitle="Distribución mensual">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={productData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {productData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Bottom Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Alerts */}
          <div className="lg:col-span-2">
            <Card title="Alertas Inteligentes" subtitle="Recomendaciones del sistema">
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-medium text-yellow-900">Stock Bajo Detectado</p>
                    <p className="text-sm text-yellow-700 mt-1">
                      Se recomienda reabastecer: Leche entera (50L), Azúcar (25kg)
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-medium text-blue-900">Demanda Alta Prevista</p>
                    <p className="text-sm text-blue-700 mt-1">
                      Se espera aumento del 25% en ventas de helados este fin de semana
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <Factory className="w-5 h-5 text-green-600 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-medium text-green-900">Producción Óptima</p>
                    <p className="text-sm text-green-700 mt-1">
                      Lote #245 completado con 98% de eficiencia
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card title="Actividad Reciente" subtitle="Últimas acciones">
            <div className="space-y-4">
              {recentActivity.map((activity) => {
                const Icon = activity.icon;
                return (
                  <div key={activity.id} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#F8F9FA] flex items-center justify-center flex-shrink-0">
                      <Icon className="w-4 h-4 text-[#6C757D]" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-[#1A1A1A]">{activity.message}</p>
                      <p className="text-xs text-[#6C757D] mt-1 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {activity.time}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
