import { TopBar } from '../components/Layout/TopBar';
import { Card } from '../components/UI/Card';
import { Brain, TrendingUp, AlertTriangle, Sparkles, BarChart3, Target } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useState } from 'react';
import { notify } from '../lib/actions';

const demandPrediction = [
  { week: 'Sem 1', predicted: 4200, actual: 4100 },
  { week: 'Sem 2', predicted: 4500, actual: 4600 },
  { week: 'Sem 3', predicted: 5100, actual: 5000 },
  { week: 'Sem 4', predicted: 5500, actual: 0 },
];

const productRotation = [
  { product: 'Yogurt Natural', rotation: 92, status: 'high' },
  { product: 'Helado Vainilla', rotation: 85, status: 'high' },
  { product: 'Queso Fresco', rotation: 78, status: 'medium' },
  { product: 'Mantequilla', rotation: 45, status: 'low' },
  { product: 'Yogurt Fresa', rotation: 88, status: 'high' },
];

const recommendations = [
  {
    id: 1,
    type: 'demand',
    priority: 'high',
    title: 'Alta demanda prevista',
    description: 'Se espera un aumento del 35% en la demanda de helados artesanales este fin de semana debido al pronóstico de temperatura alta (28°C)',
    action: 'Aumentar producción en 40%',
    impact: '+S/ 8,500 en ventas estimadas'
  },
  {
    id: 2,
    type: 'restock',
    priority: 'high',
    title: 'Reabastecimiento crítico',
    description: 'Stock de Leche Entera alcanzará nivel crítico en 2 días según tasa de consumo actual',
    action: 'Ordenar 200L adicionales',
    impact: 'Evitar quiebre de stock'
  },
  {
    id: 3,
    type: 'optimization',
    priority: 'medium',
    title: 'Optimización de producción',
    description: 'Producir Queso Mozzarella los martes genera 15% más eficiencia que otros días de la semana',
    action: 'Reprogramar lotes al martes',
    impact: 'Ahorrar S/ 450/mes'
  },
  {
    id: 4,
    type: 'rotation',
    priority: 'low',
    title: 'Producto de baja rotación',
    description: 'Mantequilla tiene rotación 48% menor al promedio. Considerar promoción o descuento',
    action: 'Aplicar descuento 15%',
    impact: 'Mejorar rotación en 25%'
  },
];

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'high':
      return 'bg-red-100 text-red-800 border-red-200';
    case 'medium':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'low':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const getRotationColor = (status: string) => {
  switch (status) {
    case 'high':
      return 'text-green-600';
    case 'medium':
      return 'text-yellow-600';
    case 'low':
      return 'text-red-600';
    default:
      return 'text-gray-600';
  }
};

export function AI() {
  const [activeRecommendations, setActiveRecommendations] = useState(recommendations);

  const discardRecommendation = (id: number) => {
    setActiveRecommendations((current) => current.filter((rec) => rec.id !== id));
    notify('Recomendación descartada.');
  };

  return (
    <div className="flex-1 bg-[#FAFBFC]">
      <TopBar title="Inteligencia Artificial" subtitle="Análisis predictivo y recomendaciones automáticas" />

      <div className="p-8">
        {/* AI Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white">
            <div className="flex items-center gap-3 mb-3">
              <Brain className="w-8 h-8" />
              <p className="text-sm opacity-90">Precisión IA</p>
            </div>
            <p className="text-3xl font-semibold">94.2%</p>
            <p className="text-sm opacity-75 mt-1">Predicciones acertadas</p>
          </div>

          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
            <div className="flex items-center gap-3 mb-3">
              <TrendingUp className="w-8 h-8" />
              <p className="text-sm opacity-90">Ahorros Generados</p>
            </div>
            <p className="text-3xl font-semibold">S/ 12,450</p>
            <p className="text-sm opacity-75 mt-1">Este mes</p>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white">
            <div className="flex items-center gap-3 mb-3">
              <Target className="w-8 h-8" />
              <p className="text-sm opacity-90">Recomendaciones</p>
            </div>
            <p className="text-3xl font-semibold">24</p>
            <p className="text-sm opacity-75 mt-1">Activas este mes</p>
          </div>

          <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 text-white">
            <div className="flex items-center gap-3 mb-3">
              <Sparkles className="w-8 h-8" />
              <p className="text-sm opacity-90">Automatizaciones</p>
            </div>
            <p className="text-3xl font-semibold">8</p>
            <p className="text-sm opacity-75 mt-1">Procesos optimizados</p>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <Card title="Predicción de Demanda" subtitle="IA vs Real - Últimas 4 semanas">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={demandPrediction}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E9ECEF" />
                <XAxis dataKey="week" stroke="#6C757D" />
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
                  dataKey="predicted"
                  name="Predicho"
                  stroke="#A7D8DE"
                  strokeWidth={3}
                  dot={{ fill: '#A7D8DE', r: 5 }}
                />
                <Line
                  type="monotone"
                  dataKey="actual"
                  name="Real"
                  stroke="#8BC34A"
                  strokeWidth={2}
                  dot={{ fill: '#8BC34A', r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          <Card title="Análisis de Rotación" subtitle="Índice de rotación por producto">
            <div className="space-y-4">
              {productRotation.map((item, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-[#1A1A1A]">{item.product}</span>
                    <span className={`text-sm font-semibold ${getRotationColor(item.status)}`}>
                      {item.rotation}%
                    </span>
                  </div>
                  <div className="w-full bg-[#E9ECEF] rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        item.status === 'high' ? 'bg-green-500' :
                        item.status === 'medium' ? 'bg-yellow-500' :
                        'bg-red-500'
                      }`}
                      style={{ width: `${item.rotation}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* AI Recommendations */}
        <Card title="Recomendaciones Inteligentes" subtitle="Sugerencias automáticas generadas por IA">
          <div className="space-y-4">
            {activeRecommendations.map((rec) => (
              <div
                key={rec.id}
                className={`border rounded-lg p-5 ${getPriorityColor(rec.priority)}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      rec.priority === 'high' ? 'bg-red-200' :
                      rec.priority === 'medium' ? 'bg-yellow-200' :
                      'bg-blue-200'
                    }`}>
                      {rec.type === 'demand' && <TrendingUp className="w-5 h-5" />}
                      {rec.type === 'restock' && <AlertTriangle className="w-5 h-5" />}
                      {rec.type === 'optimization' && <Sparkles className="w-5 h-5" />}
                      {rec.type === 'rotation' && <BarChart3 className="w-5 h-5" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-semibold">{rec.title}</h4>
                        <span className={`text-xs px-2 py-1 rounded-full uppercase ${
                          rec.priority === 'high' ? 'bg-red-200 text-red-900' :
                          rec.priority === 'medium' ? 'bg-yellow-200 text-yellow-900' :
                          'bg-blue-200 text-blue-900'
                        }`}>
                          {rec.priority === 'high' ? 'Alta' : rec.priority === 'medium' ? 'Media' : 'Baja'}
                        </span>
                      </div>
                      <p className="text-sm mb-3">{rec.description}</p>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <Brain className="w-4 h-4" />
                          <span className="text-sm font-medium">Acción: {rec.action}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Target className="w-4 h-4" />
                          <span className="text-sm font-medium">Impacto: {rec.impact}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <button onClick={() => notify(`Recomendación aplicada: ${rec.action}`)} className="px-4 py-2 bg-white rounded-lg text-sm font-medium hover:shadow-md transition-all">
                    Aplicar Recomendación
                  </button>
                  <button onClick={() => notify(`${rec.title}\n\n${rec.description}\n\nImpacto: ${rec.impact}`)} className="px-4 py-2 bg-white/50 rounded-lg text-sm hover:bg-white transition-all">
                    Ver Detalles
                  </button>
                  <button onClick={() => discardRecommendation(rec.id)} className="px-4 py-2 bg-white/50 rounded-lg text-sm hover:bg-white transition-all">
                    Descartar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
