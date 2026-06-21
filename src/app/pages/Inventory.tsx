import { TopBar } from '../components/Layout/TopBar';
import { Card } from '../components/UI/Card';
import { Plus, Filter, Download, Search, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { downloadCsv, notify } from '../lib/actions';
import { apiFetch, useApi } from '../lib/api';

const fallbackProducts = [
  { id: 1, name: 'Yogurt Natural 1L', category: 'Yogurt', stock: 450, min: 200, expiry: '2026-06-15', status: 'good' },
  { id: 2, name: 'Helado Vainilla 1L', category: 'Helado', stock: 180, min: 150, expiry: '2026-07-20', status: 'good' },
  { id: 3, name: 'Queso Fresco 500g', category: 'Queso', stock: 85, min: 100, expiry: '2026-05-25', status: 'low' },
  { id: 4, name: 'Mantequilla 250g', category: 'Mantequilla', stock: 320, min: 200, expiry: '2026-08-10', status: 'good' },
  { id: 5, name: 'Leche Entera 1L', category: 'Leche', stock: 45, min: 100, expiry: '2026-05-18', status: 'critical' },
  { id: 6, name: 'Yogurt Fresa 1L', category: 'Yogurt', stock: 380, min: 200, expiry: '2026-06-10', status: 'good' },
  { id: 7, name: 'Helado Chocolate 1L', category: 'Helado', stock: 95, min: 150, expiry: '2026-05-15', status: 'critical' },
  { id: 8, name: 'Queso Mozzarella 500g', category: 'Queso', stock: 210, min: 150, expiry: '2026-06-05', status: 'good' },
];

const getStatusColor = (status: string) => {
  switch (status) {
    case 'good':
      return 'bg-green-100 text-green-800';
    case 'low':
      return 'bg-yellow-100 text-yellow-800';
    case 'critical':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'good':
      return <CheckCircle className="w-4 h-4" />;
    case 'low':
      return <AlertCircle className="w-4 h-4" />;
    case 'critical':
      return <XCircle className="w-4 h-4" />;
    default:
      return null;
  }
};

const getStatusText = (status: string) => {
  switch (status) {
    case 'good':
      return 'Stock Normal';
    case 'low':
      return 'Stock Bajo';
    case 'critical':
      return 'Stock Crítico';
    default:
      return 'Desconocido';
  }
};

const inventoryExportColumns = [
  { header: 'ID', value: 'id' },
  { header: 'Producto', value: 'name' },
  { header: 'Categoría', value: 'category' },
  { header: 'Precio', value: (product: typeof fallbackProducts[number] & { price?: number }) => product.price ?? '' },
  { header: 'Stock actual', value: 'stock' },
  { header: 'Stock mínimo', value: 'min' },
  { header: 'Fecha de vencimiento', value: 'expiry' },
  { header: 'Estado', value: (product: typeof fallbackProducts[number]) => getStatusText(product.status) },
];

export function Inventory() {
  const { data: apiProducts } = useApi('/api/products', fallbackProducts);
  const [products, setProducts] = useState(fallbackProducts);
  const [filter, setFilter] = useState<'all' | 'low' | 'critical'>('all');
  const visibleProducts = filter === 'all' ? products : products.filter((product) => product.status === filter);

  useEffect(() => {
    setProducts(apiProducts);
  }, [apiProducts]);

  const addProduct = async () => {
    const name = window.prompt('Nombre del producto');
    if (!name) return;
    const category = window.prompt('Categoría', 'Lácteos') || 'Lácteos';
    const price = Number(window.prompt('Precio', '0') || 0);
    const stock = Number(window.prompt('Stock actual', '100') || 0);
    const min = Number(window.prompt('Stock mínimo', '50') || 0);
    const expiry = window.prompt('Fecha de vencimiento', '2026-12-31') || '2026-12-31';
    const created = await apiFetch<typeof fallbackProducts[number]>('/api/products', {
      method: 'POST',
      body: JSON.stringify({ name, category, price, stock, min, expiry }),
    });
    setProducts((current) => [created, ...current]);
    notify('Producto agregado a MySQL.');
  };

  const editProduct = async (id: number) => {
    const product = products.find((item) => item.id === id);
    if (!product) return;
      const stock = Number(window.prompt('Stock actual', String(product.stock)) || product.stock);
      const min = Number(window.prompt('Stock mínimo', String(product.min)) || product.min);
    const updated = await apiFetch<typeof fallbackProducts[number]>(`/api/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        name: window.prompt('Nombre del producto', product.name) || product.name,
        category: window.prompt('Categoría', product.category) || product.category,
        price: 'price' in product ? product.price : 0,
        stock,
        min,
        expiry: window.prompt('Fecha de vencimiento', product.expiry) || product.expiry,
      }),
    });
    setProducts((current) => current.map((item) => item.id === id ? updated : item));
    notify('Producto actualizado en MySQL.');
  };

  const deleteProduct = async (id: number) => {
    if (!window.confirm('¿Eliminar este producto?')) return;
    await apiFetch(`/api/products/${id}`, { method: 'DELETE' });
    setProducts((current) => current.filter((product) => product.id !== id));
    notify('Producto dado de baja en MySQL.');
  };

  const normalStock = products.filter((product) => product.status === 'good').length;
  const lowStock = products.filter((product) => product.status === 'low').length;
  const criticalStock = products.filter((product) => product.status === 'critical').length;

  return (
    <div className="flex-1 bg-[#FAFBFC]">
      <TopBar title="Inventario Inteligente" subtitle="Gestión de productos y stock" />

      <div className="p-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-xl border border-[#E9ECEF] p-6">
            <p className="text-sm text-[#6C757D] mb-1">Total Productos</p>
            <p className="text-3xl font-semibold text-[#1A1A1A]">{products.length}</p>
          </div>
          <div className="bg-white rounded-xl border border-[#E9ECEF] p-6">
            <p className="text-sm text-[#6C757D] mb-1">Stock Normal</p>
            <p className="text-3xl font-semibold text-green-600">{normalStock}</p>
          </div>
          <div className="bg-white rounded-xl border border-[#E9ECEF] p-6">
            <p className="text-sm text-[#6C757D] mb-1">Stock Bajo</p>
            <p className="text-3xl font-semibold text-yellow-600">{lowStock}</p>
          </div>
          <div className="bg-white rounded-xl border border-[#E9ECEF] p-6">
            <p className="text-sm text-[#6C757D] mb-1">Stock Crítico</p>
            <p className="text-3xl font-semibold text-red-600">{criticalStock}</p>
          </div>
        </div>

        {/* Main Table */}
        <Card
          title="Productos en Inventario"
          subtitle="Lista completa de productos"
          headerAction={
            <div className="flex gap-2">
              <button onClick={() => setFilter(filter === 'all' ? 'low' : filter === 'low' ? 'critical' : 'all')} className="px-4 py-2 border border-[#E9ECEF] rounded-lg hover:bg-[#F8F9FA] transition-colors flex items-center gap-2">
                <Filter className="w-4 h-4" />
                {filter === 'all' ? 'Filtrar' : filter === 'low' ? 'Stock Bajo' : 'Stock Crítico'}
              </button>
              <button onClick={() => downloadCsv('inventario_productos.csv', visibleProducts, inventoryExportColumns)} className="px-4 py-2 border border-[#E9ECEF] rounded-lg hover:bg-[#F8F9FA] transition-colors flex items-center gap-2">
                <Download className="w-4 h-4" />
                Exportar
              </button>
              <button onClick={addProduct} className="px-4 py-2 bg-[#A7D8DE] text-[#1A1A1A] rounded-lg hover:bg-[#8BC7CE] transition-colors flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Agregar Producto
              </button>
            </div>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#E9ECEF]">
                  <th className="text-left py-3 px-4 text-sm font-medium text-[#6C757D]">Producto</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-[#6C757D]">Categoría</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-[#6C757D]">Stock Actual</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-[#6C757D]">Stock Mínimo</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-[#6C757D]">Vencimiento</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-[#6C757D]">Estado</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-[#6C757D]">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {visibleProducts.map((product) => (
                  <tr key={product.id} className="border-b border-[#E9ECEF] hover:bg-[#F8F9FA] transition-colors">
                    <td className="py-4 px-4">
                      <p className="font-medium text-[#1A1A1A]">{product.name}</p>
                    </td>
                    <td className="py-4 px-4">
                      <span className="px-3 py-1 bg-[#D4EEF1] text-[#1A1A1A] rounded-full text-sm">
                        {product.category}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-medium text-[#1A1A1A]">{product.stock} un.</p>
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-[#6C757D]">{product.min} un.</p>
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-[#6C757D]">{product.expiry}</p>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`px-3 py-1 rounded-full text-sm flex items-center gap-2 w-fit ${getStatusColor(product.status)}`}>
                        {getStatusIcon(product.status)}
                        {getStatusText(product.status)}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex gap-2">
                        <button onClick={() => editProduct(product.id)} className="text-[#A7D8DE] hover:text-[#8BC7CE] text-sm">Editar</button>
                        <button onClick={() => deleteProduct(product.id)} className="text-red-600 hover:text-red-700 text-sm">Eliminar</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* AI Recommendations */}
        <div className="mt-6">
          <Card title="Recomendaciones IA" subtitle="Sugerencias automáticas del sistema">
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
                <XCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-red-900">Reabastecimiento Urgente</p>
                  <p className="text-sm text-red-700 mt-1">
                    Leche Entera: 45 unidades (mínimo 100). Pedido sugerido: 150 unidades
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-yellow-900">Próximo a Vencimiento</p>
                  <p className="text-sm text-yellow-700 mt-1">
                    Helado Chocolate vence en 5 días. Considerar promoción o descuento
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <CheckCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-blue-900">Optimización de Stock</p>
                  <p className="text-sm text-blue-700 mt-1">
                    Basado en tendencias, aumentar stock de Yogurt Natural en 20% para la próxima semana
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
