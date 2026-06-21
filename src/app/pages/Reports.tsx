import { TopBar } from '../components/Layout/TopBar';
import { Card } from '../components/UI/Card';
import { FileText, Download, Calendar, TrendingUp, TrendingDown } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useEffect, useState } from 'react';
import { downloadCsv, downloadText, notify } from '../lib/actions';
import { apiFetch, useApi } from '../lib/api';

const salesComparison = [
  { month: 'Ene', actual: 45000, previous: 38000 },
  { month: 'Feb', actual: 42000, previous: 40000 },
  { month: 'Mar', actual: 52000, previous: 43000 },
  { month: 'Abr', actual: 48000, previous: 45000 },
  { month: 'May', actual: 58000, previous: 47000 },
];

const categoryData = [
  { category: 'Yogurt', ventas: 28000 },
  { category: 'Helado', ventas: 22000 },
  { category: 'Queso', ventas: 18000 },
  { category: 'Mantequilla', ventas: 12000 },
];

const fallbackReports = [
  { id: 1, title: 'Reporte de Ventas Mensual', type: 'Ventas', date: '2026-05-01', size: '2.5 MB' },
  { id: 2, title: 'Reporte de Producción Abril', type: 'Producción', date: '2026-04-30', size: '1.8 MB' },
  { id: 3, title: 'Reporte de Inventario Trimestral', type: 'Inventario', date: '2026-03-31', size: '3.2 MB' },
  { id: 4, title: 'Análisis de Rentabilidad Q1', type: 'Finanzas', date: '2026-03-31', size: '4.1 MB' },
];

const reportExportColumns = [
  { header: 'ID', value: 'id' },
  { header: 'Título', value: 'title' },
  { header: 'Tipo de reporte', value: 'type' },
  { header: 'Fecha de generación', value: 'date' },
  { header: 'Tamaño de archivo', value: 'size' },
];

const escapeHtml = (value: unknown) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const buildReportHtml = (report: typeof fallbackReports[number]) => `
  <h1>${escapeHtml(report.title)}</h1>
  <p class="muted">Reporte generado desde el sistema Bonanza</p>
  <table>
    <thead>
      <tr>
        <th>ID</th>
        <th>Título</th>
        <th>Tipo de reporte</th>
        <th>Fecha de generación</th>
        <th>Tamaño de archivo</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>${escapeHtml(report.id)}</td>
        <td>${escapeHtml(report.title)}</td>
        <td>${escapeHtml(report.type)}</td>
        <td>${escapeHtml(report.date)}</td>
        <td>${escapeHtml(report.size)}</td>
      </tr>
    </tbody>
  </table>
`;

export function Reports() {
  const { data: apiReports } = useApi('/api/reports', fallbackReports);
  const [reports, setReports] = useState(fallbackReports);

  useEffect(() => {
    setReports(apiReports);
  }, [apiReports]);

  const generateReport = async () => {
    const type = window.prompt('Tipo de reporte', 'Ventas') || 'Ventas';
    const title = `Reporte de ${type} ${new Date().toLocaleDateString('es-PE')}`;
    const report = await apiFetch<typeof fallbackReports[number]>('/api/reports', {
      method: 'POST',
      body: JSON.stringify({ title, type, format: 'PDF', size: '1.2 MB' }),
    });
    setReports((current) => [report, ...current]);
    notify('Reporte generado en MySQL.');
  };

  const downloadReport = (report: typeof fallbackReports[number], format: 'pdf' | 'excel') => {
    if (format === 'excel') {
      downloadCsv(`${report.title}.csv`, [report], reportExportColumns);
    } else {
      downloadText(`${report.title}.html`, buildReportHtml(report), 'text/html;charset=utf-8');
    }
  };

  return (
    <div className="flex-1 bg-[#FAFBFC]">
      <TopBar title="Reportes Gerenciales" subtitle="Análisis e informes del negocio" />

      <div className="p-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-xl border border-[#E9ECEF] p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-[#6C757D]">Ventas del Mes</p>
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <p className="text-3xl font-semibold text-[#1A1A1A]">S/ 58,000</p>
            <p className="text-sm text-green-600 mt-1">+23.4% vs mes anterior</p>
          </div>

          <div className="bg-white rounded-xl border border-[#E9ECEF] p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-[#6C757D]">Producción</p>
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <p className="text-3xl font-semibold text-[#1A1A1A]">12,450</p>
            <p className="text-sm text-green-600 mt-1">+15.2% vs mes anterior</p>
          </div>

          <div className="bg-white rounded-xl border border-[#E9ECEF] p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-[#6C757D]">Margen de Ganancia</p>
              <TrendingDown className="w-5 h-5 text-red-600" />
            </div>
            <p className="text-3xl font-semibold text-[#1A1A1A]">32.5%</p>
            <p className="text-sm text-red-600 mt-1">-2.1% vs mes anterior</p>
          </div>

          <div className="bg-white rounded-xl border border-[#E9ECEF] p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-[#6C757D]">Rotación Stock</p>
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <p className="text-3xl font-semibold text-[#1A1A1A]">8.2</p>
            <p className="text-sm text-green-600 mt-1">+5.8% vs mes anterior</p>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <Card title="Comparativa de Ventas" subtitle="Año actual vs anterior">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={salesComparison}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E9ECEF" />
                <XAxis dataKey="month" stroke="#6C757D" />
                <YAxis stroke="#6C757D" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E9ECEF',
                    borderRadius: '8px'
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="actual"
                  name="2026"
                  stroke="#A7D8DE"
                  strokeWidth={3}
                  dot={{ fill: '#A7D8DE', r: 5 }}
                />
                <Line
                  type="monotone"
                  dataKey="previous"
                  name="2025"
                  stroke="#E9ECEF"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={{ fill: '#6C757D', r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          <Card title="Ventas por Categoría" subtitle="Distribución mensual">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E9ECEF" />
                <XAxis dataKey="category" stroke="#6C757D" />
                <YAxis stroke="#6C757D" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E9ECEF',
                    borderRadius: '8px'
                  }}
                />
                <Bar dataKey="ventas" fill="#A7D8DE" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Reports List */}
        <Card
          title="Reportes Disponibles"
          subtitle="Histórico de informes generados"
          headerAction={
            <button onClick={generateReport} className="px-4 py-2 bg-[#A7D8DE] text-[#1A1A1A] rounded-lg hover:bg-[#8BC7CE] transition-colors flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Generar Reporte
            </button>
          }
        >
          <div className="space-y-3">
            {reports.map((report) => (
              <div
                key={report.id}
                className="flex items-center justify-between p-4 border border-[#E9ECEF] rounded-lg hover:shadow-md transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-[#D4EEF1] rounded-lg flex items-center justify-center">
                    <FileText className="w-6 h-6 text-[#A7D8DE]" />
                  </div>
                  <div>
                    <p className="font-medium text-[#1A1A1A]">{report.title}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-sm px-2 py-1 bg-[#F8F9FA] text-[#6C757D] rounded">
                        {report.type}
                      </span>
                      <span className="text-sm text-[#6C757D] flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {report.date}
                      </span>
                      <span className="text-sm text-[#6C757D]">{report.size}</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => downloadReport(report, 'pdf')} className="px-4 py-2 border border-[#E9ECEF] rounded-lg hover:bg-[#F8F9FA] transition-colors flex items-center gap-2">
                    <Download className="w-4 h-4" />
                    PDF
                  </button>
                  <button onClick={() => downloadReport(report, 'excel')} className="px-4 py-2 border border-[#E9ECEF] rounded-lg hover:bg-[#F8F9FA] transition-colors flex items-center gap-2">
                    <Download className="w-4 h-4" />
                    Excel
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
