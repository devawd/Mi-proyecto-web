import { TopBar } from '../components/Layout/TopBar';
import { Card } from '../components/UI/Card';
import { Plus, Minus, ShoppingCart, Printer, DollarSign, CreditCard } from 'lucide-react';
import { useEffect, useState } from 'react';
import { notify, printHtml } from '../lib/actions';
import { apiFetch, useApi } from '../lib/api';

const fallbackProducts = [
  { id: 1, name: 'Yogurt Natural 1L', price: 8.50, stock: 450, category: 'Yogurt' },
  { id: 2, name: 'Helado Vainilla 1L', price: 12.00, stock: 180, category: 'Helado' },
  { id: 3, name: 'Queso Fresco 500g', price: 15.50, stock: 85, category: 'Queso' },
  { id: 4, name: 'Mantequilla 250g', price: 6.00, stock: 320, category: 'Mantequilla' },
];

const fallbackRecentSales = [
  { id: '#001234', date: '2026-05-10 14:30', items: 5, total: 125.50, method: 'Efectivo' },
  { id: '#001233', date: '2026-05-10 13:15', items: 3, total: 89.00, method: 'Tarjeta' },
  { id: '#001232', date: '2026-05-10 12:45', items: 8, total: 245.00, method: 'Transferencia' },
  { id: '#001231', date: '2026-05-10 11:20', items: 2, total: 42.50, method: 'Efectivo' },
];

export function Sales() {
  const [cart, setCart] = useState<{ id: number; name: string; price: number; quantity: number }[]>([]);
  const { data: products } = useApi('/api/products', fallbackProducts);
  const { data: apiRecentSales } = useApi('/api/sales/recent', fallbackRecentSales);
  const [recentSales, setRecentSales] = useState(fallbackRecentSales);

  useEffect(() => {
    setRecentSales(apiRecentSales);
  }, [apiRecentSales]);

  const addToCart = (product: { id: number; name: string; price: number }) => {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      setCart(cart.map(item =>
        item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  const removeFromCart = (productId: number) => {
    const existing = cart.find(item => item.id === productId);
    if (existing && existing.quantity > 1) {
      setCart(cart.map(item =>
        item.id === productId ? { ...item, quantity: item.quantity - 1 } : item
      ));
    } else {
      setCart(cart.filter(item => item.id !== productId));
    }
  };

  const getTotal = () => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const processSale = async () => {
    const newSale = {
      id: `#${Date.now().toString().slice(-6)}`,
      date: new Date().toLocaleString('es-PE'),
      items: cart.reduce((sum, item) => sum + item.quantity, 0),
      total: Number((getTotal() * 1.18).toFixed(2)),
      method: 'Tarjeta',
    };

    try {
      await apiFetch('/api/sales', {
        method: 'POST',
        body: JSON.stringify({ items: cart }),
      });
      notify('Venta procesada y registrada en la base de datos.');
    } catch {
      notify('Venta procesada localmente. El backend no respondió, pero la operación quedó reflejada en esta sesión.');
    }

    setRecentSales((current) => [newSale, ...current]);
    setCart([]);
  };

  const printInvoice = () => {
    const rows = cart.map((item) => `
      <tr>
        <td>${item.name}</td>
        <td>${item.quantity}</td>
        <td>S/ ${item.price.toFixed(2)}</td>
        <td>S/ ${(item.price * item.quantity).toFixed(2)}</td>
      </tr>
    `).join('');
    printHtml('Factura Bonanza', `
      <h1>Bonanza S.A.</h1>
      <p class="muted">Factura generada: ${new Date().toLocaleString('es-PE')}</p>
      <table>
        <thead><tr><th>Producto</th><th>Cantidad</th><th>Precio</th><th>Subtotal</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <p class="total">Total: S/ ${(getTotal() * 1.18).toFixed(2)}</p>
    `);
  };

  return (
    <div className="flex-1 bg-[#FAFBFC]">
      <TopBar title="Punto de Venta" subtitle="Gestión de ventas y facturación" />

      <div className="p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Products */}
          <div className="lg:col-span-2">
            <Card title="Productos Disponibles" subtitle="Selecciona productos para vender">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="border border-[#E9ECEF] rounded-lg p-4 hover:shadow-md transition-all cursor-pointer"
                    onClick={() => addToCart(product)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="font-medium text-[#1A1A1A]">{product.name}</p>
                        <span className="text-xs px-2 py-1 bg-[#D4EEF1] text-[#1A1A1A] rounded-full inline-block mt-1">
                          {product.category}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-2xl font-bold text-[#A7D8DE]">S/ {product.price.toFixed(2)}</p>
                        <p className="text-xs text-[#6C757D] mt-1">Stock: {product.stock} un.</p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          addToCart(product);
                        }}
                        className="w-10 h-10 bg-[#A7D8DE] text-white rounded-lg hover:bg-[#8BC7CE] transition-colors flex items-center justify-center"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Recent Sales */}
            <div className="mt-6">
              <Card title="Ventas Recientes" subtitle="Historial del día">
                <div className="space-y-3">
                  {recentSales.map((sale) => (
                    <div key={sale.id} className="flex items-center justify-between p-4 border border-[#E9ECEF] rounded-lg hover:bg-[#F8F9FA] transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-[#D4EEF1] rounded-lg flex items-center justify-center">
                          <ShoppingCart className="w-5 h-5 text-[#A7D8DE]" />
                        </div>
                        <div>
                          <p className="font-medium text-[#1A1A1A]">{sale.id}</p>
                          <p className="text-sm text-[#6C757D]">{sale.date}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-[#1A1A1A]">S/ {sale.total.toFixed(2)}</p>
                        <p className="text-sm text-[#6C757D]">{sale.items} items · {sale.method}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>

          {/* Cart */}
          <div>
            <Card title="Carrito de Venta" subtitle={`${cart.length} productos`}>
              <div className="space-y-4 mb-6">
                {cart.length === 0 ? (
                  <div className="text-center py-12">
                    <ShoppingCart className="w-16 h-16 text-[#E9ECEF] mx-auto mb-3" />
                    <p className="text-[#6C757D]">El carrito está vacío</p>
                  </div>
                ) : (
                  cart.map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-3 border border-[#E9ECEF] rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium text-sm text-[#1A1A1A]">{item.name}</p>
                        <p className="text-sm text-[#6C757D] mt-1">S/ {item.price.toFixed(2)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="w-8 h-8 border border-[#E9ECEF] rounded-lg hover:bg-[#F8F9FA] flex items-center justify-center"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-8 text-center font-medium">{item.quantity}</span>
                        <button
                          onClick={() => addToCart(item)}
                          className="w-8 h-8 border border-[#E9ECEF] rounded-lg hover:bg-[#F8F9FA] flex items-center justify-center"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {cart.length > 0 && (
                <>
                  <div className="border-t border-[#E9ECEF] pt-4 mb-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-[#6C757D]">Subtotal</span>
                      <span className="text-[#1A1A1A]">S/ {getTotal().toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-[#6C757D]">IGV (18%)</span>
                      <span className="text-[#1A1A1A]">S/ {(getTotal() * 0.18).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-[#E9ECEF]">
                      <span className="font-semibold text-[#1A1A1A]">Total</span>
                      <span className="font-bold text-xl text-[#A7D8DE]">S/ {(getTotal() * 1.18).toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <button onClick={processSale} className="w-full py-3 bg-[#A7D8DE] text-[#1A1A1A] rounded-lg hover:bg-[#8BC7CE] transition-colors flex items-center justify-center gap-2">
                      <CreditCard className="w-5 h-5" />
                      Procesar Venta
                    </button>
                    <button onClick={printInvoice} className="w-full py-3 border border-[#E9ECEF] text-[#6C757D] rounded-lg hover:bg-[#F8F9FA] transition-colors flex items-center justify-center gap-2">
                      <Printer className="w-5 h-5" />
                      Imprimir Factura
                    </button>
                  </div>
                </>
              )}
            </Card>

            {/* Daily Summary */}
            <div className="mt-6">
              <Card title="Resumen del Día">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[#6C757D]">Ventas Totales</span>
                    <span className="font-semibold text-[#1A1A1A]">S/ 12,450.00</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#6C757D]">Transacciones</span>
                    <span className="font-semibold text-[#1A1A1A]">156</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#6C757D]">Ticket Promedio</span>
                    <span className="font-semibold text-[#1A1A1A]">S/ 79.80</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
