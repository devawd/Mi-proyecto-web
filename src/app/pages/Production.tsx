import { TopBar } from '../components/Layout/TopBar';
import { Card } from '../components/UI/Card';
import { Plus, Calendar, Play, Pause, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useEffect, useState } from 'react';
import { notify } from '../lib/actions';
import { apiFetch, useApi } from '../lib/api';

const fallbackBatches = [
  { id: 'L-245', product: 'Yogurt Natural', quantity: 500, status: 'completed', progress: 100, startDate: '2026-05-08', endDate: '2026-05-09' },
  { id: 'L-246', product: 'Helado Vainilla', quantity: 300, status: 'in-progress', progress: 65, startDate: '2026-05-09', endDate: '2026-05-10' },
  { id: 'L-247', product: 'Queso Fresco', quantity: 200, status: 'in-progress', progress: 40, startDate: '2026-05-09', endDate: '2026-05-11' },
  { id: 'L-248', product: 'Mantequilla', quantity: 150, status: 'pending', progress: 0, startDate: '2026-05-11', endDate: '2026-05-12' },
];

const fallbackEfficiencyData = [
  { month: 'Ene', efficiency: 92 },
  { month: 'Feb', efficiency: 88 },
  { month: 'Mar', efficiency: 95 },
  { month: 'Abr', efficiency: 91 },
  { month: 'May', efficiency: 98 },
];

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'completed':
      return <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm flex items-center gap-2"><CheckCircle className="w-4 h-4" />Completado</span>;
    case 'in-progress':
      return <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm flex items-center gap-2"><Play className="w-4 h-4" />En Proceso</span>;
    case 'pending':
      return <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm flex items-center gap-2"><Clock className="w-4 h-4" />Pendiente</span>;
    default:
      return null;
  }
};

export function Production() {
  const { data: apiBatches } = useApi('/api/production/batches', fallbackBatches);
  const { data: efficiencyData } = useApi('/api/production/efficiency', fallbackEfficiencyData);
  const [batches, setBatches] = useState(fallbackBatches);

  useEffect(() => {
    setBatches(apiBatches);
  }, [apiBatches]);

  const addBatch = async () => {
    const product = window.prompt('Producto del nuevo lote', 'Yogurt Natural');
    if (!product) return;
    const quantity = Number(window.prompt('Cantidad', '100') || 100);
    const created = await apiFetch<typeof fallbackBatches[number]>('/api/production/batches', {
      method: 'POST',
      body: JSON.stringify({
      product,
      quantity,
      startDate: new Date().toISOString().slice(0, 10),
      endDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
      }),
    });
    setBatches((current) => [created, ...current]);
    notify('Nuevo lote creado en MySQL.');
  };

  const updateBatch = async (id: string, status: string, progress: number) => {
    await apiFetch(`/api/production/batches/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, progress }),
    });
    setBatches((current) => current.map((batch) => batch.id === id ? { ...batch, status, progress } : batch));
  };
  const activeBatches = batches.filter((batch) => batch.status === 'in-progress').length;
  const completedBatches = batches.filter((batch) => batch.status === 'completed').length;
  const pendingBatches = batches.filter((batch) => batch.status === 'pending').length;
  const averageEfficiency = Math.round(
    efficiencyData.reduce((sum, item) => sum + Number(item.efficiency), 0) / Math.max(efficiencyData.length, 1),
  );

  return (
    <div className="flex-1 bg-[#FAFBFC]">
      <TopBar title="Planificación de Producción" subtitle="Gestión de lotes y fabricación" />

      <div className="p-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-xl border border-[#E9ECEF] p-6">
            <p className="text-sm text-[#6C757D] mb-1">Lotes Activos</p>
            <p className="text-3xl font-semibold text-blue-600">{activeBatches}</p>
          </div>
          <div className="bg-white rounded-xl border border-[#E9ECEF] p-6">
            <p className="text-sm text-[#6C757D] mb-1">Completados Hoy</p>
            <p className="text-3xl font-semibold text-green-600">{completedBatches}</p>
          </div>
          <div className="bg-white rounded-xl border border-[#E9ECEF] p-6">
            <p className="text-sm text-[#6C757D] mb-1">Eficiencia Promedio</p>
            <p className="text-3xl font-semibold text-[#A7D8DE]">{averageEfficiency}%</p>
          </div>
          <div className="bg-white rounded-xl border border-[#E9ECEF] p-6">
            <p className="text-sm text-[#6C757D] mb-1">Pendientes</p>
            <p className="text-3xl font-semibold text-yellow-600">{pendingBatches}</p>
          </div>
        </div>

        {/* Batches Table */}
        <div className="mb-6">
          <Card
            title="Lotes de Producción"
            subtitle="Estado actual de fabricación"
            headerAction={
              <button onClick={addBatch} className="px-4 py-2 bg-[#A7D8DE] text-[#1A1A1A] rounded-lg hover:bg-[#8BC7CE] transition-colors flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Nuevo Lote
              </button>
            }
          >
            <div className="space-y-4">
              {batches.map((batch) => (
                <div key={batch.id} className="border border-[#E9ECEF] rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-4">
                      <div>
                        <p className="font-semibold text-lg text-[#1A1A1A]">{batch.id}</p>
                        <p className="text-sm text-[#6C757D]">{batch.product}</p>
                      </div>
                      <div className="h-8 w-px bg-[#E9ECEF]"></div>
                      <div>
                        <p className="text-sm text-[#6C757D]">Cantidad</p>
                        <p className="font-medium text-[#1A1A1A]">{batch.quantity} un.</p>
                      </div>
                    </div>
                    {getStatusBadge(batch.status)}
                  </div>

                  <div className="mb-3">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm text-[#6C757D]">Progreso</span>
                      <span className="text-sm font-medium text-[#1A1A1A]">{batch.progress}%</span>
                    </div>
                    <div className="w-full bg-[#E9ECEF] rounded-full h-2">
                      <div
                        className="bg-[#A7D8DE] h-2 rounded-full transition-all"
                        style={{ width: `${batch.progress}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2 text-[#6C757D]">
                        <Calendar className="w-4 h-4" />
                        <span>Inicio: {batch.startDate}</span>
                      </div>
                      <div className="flex items-center gap-2 text-[#6C757D]">
                        <Calendar className="w-4 h-4" />
                        <span>Fin: {batch.endDate}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => notify(`${batch.id}: ${batch.product}, ${batch.quantity} unidades, progreso ${batch.progress}%.`)} className="text-[#A7D8DE] hover:text-[#8BC7CE]">Ver Detalles</button>
                      {batch.status === 'in-progress' && (
                        <button onClick={() => updateBatch(batch.id, 'pending', batch.progress)} className="text-yellow-600 hover:text-yellow-700">Pausar</button>
                      )}
                      {batch.status === 'pending' && (
                        <button onClick={() => updateBatch(batch.id, 'in-progress', Math.max(batch.progress, 10))} className="text-blue-600 hover:text-blue-700">Iniciar</button>
                      )}
                      {batch.status !== 'completed' && (
                        <button onClick={() => updateBatch(batch.id, 'completed', 100)} className="text-green-600 hover:text-green-700">Completar</button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Eficiencia de Producción" subtitle="Rendimiento mensual">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={efficiencyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E9ECEF" />
                <XAxis dataKey="month" stroke="#6C757D" />
                <YAxis stroke="#6C757D" domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E9ECEF',
                    borderRadius: '8px'
                  }}
                />
                <Bar dataKey="efficiency" fill="#A7D8DE" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card title="Recomendaciones IA" subtitle="Sugerencias de producción">
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-blue-900">Producción Sugerida</p>
                  <p className="text-sm text-blue-700 mt-1">
                    Aumentar producción de Yogurt Natural en 30% para cubrir demanda prevista del fin de semana
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-green-900">Eficiencia Óptima</p>
                  <p className="text-sm text-green-700 mt-1">
                    Lote L-245 completado con 98% de eficiencia, superando el promedio mensual
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <Clock className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-yellow-900">Optimización de Recursos</p>
                  <p className="text-sm text-yellow-700 mt-1">
                    Programar lote L-248 para aprovechar capacidad disponible mañana
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
