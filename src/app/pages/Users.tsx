import { TopBar } from '../components/Layout/TopBar';
import { Card } from '../components/UI/Card';
import { Plus, Edit, Trash2, Shield, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { notify } from '../lib/actions';
import { apiFetch, useApi } from '../lib/api';

const fallbackUsers = [
  { id: 1, name: 'Carlos Mendoza', email: 'cmendoza@bonanza.pe', role: 'Administrador', status: 'active', lastActive: '2026-05-10 14:30' },
  { id: 2, name: 'Ana García', email: 'agarcia@bonanza.pe', role: 'Gerente', status: 'active', lastActive: '2026-05-10 13:45' },
  { id: 3, name: 'Luis Torres', email: 'ltorres@bonanza.pe', role: 'Vendedor', status: 'active', lastActive: '2026-05-10 14:15' },
  { id: 4, name: 'María Rodríguez', email: 'mrodriguez@bonanza.pe', role: 'Almacenero', status: 'active', lastActive: '2026-05-09 18:20' },
  { id: 5, name: 'Pedro Sánchez', email: 'psanchez@bonanza.pe', role: 'Producción', status: 'inactive', lastActive: '2026-05-05 16:00' },
  { id: 6, name: 'Laura Flores', email: 'lflores@bonanza.pe', role: 'Vendedor', status: 'active', lastActive: '2026-05-10 12:30' },
];

const roles = [
  { name: 'Administrador', color: 'bg-purple-100 text-purple-800', count: 1 },
  { name: 'Gerente', color: 'bg-blue-100 text-blue-800', count: 1 },
  { name: 'Vendedor', color: 'bg-green-100 text-green-800', count: 2 },
  { name: 'Almacenero', color: 'bg-yellow-100 text-yellow-800', count: 1 },
  { name: 'Producción', color: 'bg-orange-100 text-orange-800', count: 1 },
];

const getRoleColor = (role: string) => {
  const roleMap: { [key: string]: string } = {
    'Administrador': 'bg-purple-100 text-purple-800',
    'Gerente': 'bg-blue-100 text-blue-800',
    'Vendedor': 'bg-green-100 text-green-800',
    'Almacenero': 'bg-yellow-100 text-yellow-800',
    'Producción': 'bg-orange-100 text-orange-800',
  };
  return roleMap[role] || 'bg-gray-100 text-gray-800';
};

export function Users() {
  const { data: apiUsers } = useApi('/api/users', fallbackUsers);
  const [users, setUsers] = useState(fallbackUsers);

  useEffect(() => {
    setUsers(apiUsers);
  }, [apiUsers]);

  const addUser = async () => {
    const name = window.prompt('Nombre del usuario');
    if (!name) return;
    const email = window.prompt('Email', `${name.toLowerCase().replace(/\s+/g, '.')}@bonanza.pe`) || '';
    const role = window.prompt('Rol', 'Vendedor') || 'Vendedor';
    const created = await apiFetch<typeof fallbackUsers[number]>('/api/users', {
      method: 'POST',
      body: JSON.stringify({ name, email, role, status: 'active' }),
    });
    setUsers((current) => [created, ...current]);
    notify('Usuario agregado a MySQL.');
  };

  const editUser = async (id: number) => {
    const user = users.find((item) => item.id === id);
    if (!user) return;
    const updated = await apiFetch<typeof fallbackUsers[number]>(`/api/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
      name: window.prompt('Nombre', user.name) || user.name,
      email: window.prompt('Email', user.email) || user.email,
      role: window.prompt('Rol', user.role) || user.role,
      status: window.confirm('¿Usuario activo?') ? 'active' : 'inactive',
      }),
    });
    setUsers((current) => current.map((item) => item.id === id ? updated : item));
    notify('Usuario actualizado en MySQL.');
  };

  const deleteUser = async (id: number) => {
    if (!window.confirm('¿Eliminar este usuario?')) return;
    await apiFetch(`/api/users/${id}`, { method: 'DELETE' });
    setUsers((current) => current.filter((user) => user.id !== id));
    notify('Usuario eliminado de MySQL.');
  };

  const roleCounts = users.reduce<Record<string, number>>((counts, user) => {
    counts[user.role] = (counts[user.role] || 0) + 1;
    return counts;
  }, {});
  const dynamicRoles = roles.map((role) => ({ ...role, count: roleCounts[role.name] || 0 }));

  return (
    <div className="flex-1 bg-[#FAFBFC]">
      <TopBar title="Gestión de Usuarios" subtitle="Administración de usuarios y permisos" />

      <div className="p-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-6">
          <div className="bg-white rounded-xl border border-[#E9ECEF] p-6">
            <p className="text-sm text-[#6C757D] mb-1">Total Usuarios</p>
            <p className="text-3xl font-semibold text-[#1A1A1A]">{users.length}</p>
          </div>
          {dynamicRoles.map((role, index) => (
            <div key={index} className="bg-white rounded-xl border border-[#E9ECEF] p-6">
              <p className="text-sm text-[#6C757D] mb-1">{role.name}</p>
              <p className="text-3xl font-semibold text-[#1A1A1A]">{role.count}</p>
            </div>
          ))}
        </div>

        {/* Users Table */}
        <Card
          title="Usuarios del Sistema"
          subtitle="Lista de todos los usuarios registrados"
          headerAction={
            <button onClick={addUser} className="px-4 py-2 bg-[#A7D8DE] text-[#1A1A1A] rounded-lg hover:bg-[#8BC7CE] transition-colors flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Agregar Usuario
            </button>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#E9ECEF]">
                  <th className="text-left py-3 px-4 text-sm font-medium text-[#6C757D]">Usuario</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-[#6C757D]">Email</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-[#6C757D]">Rol</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-[#6C757D]">Estado</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-[#6C757D]">Última Actividad</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-[#6C757D]">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-[#E9ECEF] hover:bg-[#F8F9FA] transition-colors">
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#A7D8DE] to-[#FFE89C] flex items-center justify-center">
                          <span className="font-semibold text-white">{user.name.split(' ').map(n => n[0]).join('')}</span>
                        </div>
                        <p className="font-medium text-[#1A1A1A]">{user.name}</p>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-[#6C757D]">{user.email}</p>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`px-3 py-1 rounded-full text-sm ${getRoleColor(user.role)}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`px-3 py-1 rounded-full text-sm ${
                        user.status === 'active'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {user.status === 'active' ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-sm text-[#6C757D]">{user.lastActive}</p>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex gap-2">
                        <button onClick={() => editUser(user.id)} className="p-2 hover:bg-[#D4EEF1] rounded-lg transition-colors">
                          <Edit className="w-4 h-4 text-[#A7D8DE]" />
                        </button>
                        <button onClick={() => deleteUser(user.id)} className="p-2 hover:bg-red-50 rounded-lg transition-colors">
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Permissions */}
        <div className="mt-6">
          <Card title="Permisos por Rol" subtitle="Control de acceso del sistema">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {dynamicRoles.map((role, index) => (
                <div key={index} className="border border-[#E9ECEF] rounded-lg p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <Shield className="w-6 h-6 text-[#A7D8DE]" />
                    <div>
                      <h4 className="font-semibold text-[#1A1A1A]">{role.name}</h4>
                      <p className="text-sm text-[#6C757D]">{role.count} usuario{role.count > 1 ? 's' : ''}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <input type="checkbox" defaultChecked onChange={() => notify(`Permiso Dashboard actualizado para ${role.name}.`)} className="rounded accent-[#A7D8DE]" />
                      <span className="text-[#6C757D]">Dashboard</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <input type="checkbox" defaultChecked onChange={() => notify(`Permiso Inventario actualizado para ${role.name}.`)} className="rounded accent-[#A7D8DE]" />
                      <span className="text-[#6C757D]">Inventario</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <input type="checkbox" defaultChecked={role.name !== 'Vendedor'} onChange={() => notify(`Permiso Producción actualizado para ${role.name}.`)} className="rounded accent-[#A7D8DE]" />
                      <span className="text-[#6C757D]">Producción</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <input type="checkbox" defaultChecked onChange={() => notify(`Permiso Ventas actualizado para ${role.name}.`)} className="rounded accent-[#A7D8DE]" />
                      <span className="text-[#6C757D]">Ventas</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <input type="checkbox" defaultChecked={role.name === 'Administrador' || role.name === 'Gerente'} onChange={() => notify(`Permiso Reportes actualizado para ${role.name}.`)} className="rounded accent-[#A7D8DE]" />
                      <span className="text-[#6C757D]">Reportes</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
