import React, { useState, useEffect, createContext, useContext } from 'react';
import { 
  BrowserRouter as Router, 
  Routes, 
  Route, 
  Navigate, 
  useNavigate,
  Link,
  useLocation
} from 'react-router-dom';
import axios from 'axios';
import { 
  LayoutDashboard, 
  Users, 
  UserCircle, 
  Package, 
  ClipboardList, 
  LogOut, 
  Plus, 
  Search, 
  FileText, 
  Camera, 
  MapPin, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Truck, 
  Settings,
  Menu,
  X,
  ChevronRight,
  ChevronLeft,
  Download,
  Phone,
  Calendar,
  CreditCard,
  Wifi,
  MessageSquare,
  DollarSign,
  ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// --- Types ---
type Role = 'Administrador' | 'Vendedor' | 'Técnico';

interface User {
  id: string;
  name: string;
  role: Role;
  email?: string;
  phone?: string;
  photo?: string;
  status: string;
  commission_rate?: number;
}

interface Plan {
  id: number;
  name: string;
  speed: string;
  price: number;
  benefits: string;
}

interface Client {
  id: number;
  name: string;
  cpf: string;
  birth_date: string;
  whatsapp: string;
  email?: string;
  cep: string;
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  state: string;
  plan_id?: number;
  plan_name?: string;
  plan_speed?: string;
  plan_price?: number;
  billing_day: number;
  status: 'Pendente' | 'Ativo' | 'Bloqueado' | 'Cancelado';
  service_period?: 'Manhã' | 'Tarde';
  vendedor_id: string;
  vendedor_name?: string;
  vendedor_value?: number;
  payment_status_vendedor?: 'Pendente' | 'Pago';
  created_at: string;
}

interface Order {
  id: number;
  client_id: number;
  client_name: string;
  client_address: string;
  client_whatsapp?: string;
  client_cpf?: string;
  service_period?: 'Manhã' | 'Tarde';
  plan_id: number;
  plan_name: string;
  plan_speed?: string;
  tecnico_id: string;
  tecnico_name: string;
  tecnico_phone?: string;
  tecnico_value?: number;
  payment_status_tecnico?: 'Pendente' | 'Pago';
  installation_date: string;
  status: 'Pendente' | 'Em deslocamento' | 'Em execução' | 'Finalizado' | 'Cancelado';
  observations?: string;
  photos?: string;
  materials?: string;
  drop_metrage?: string;
  num_initial?: string;
  num_final?: string;
  total_used?: string;
  payment_status: 'Pendente' | 'Paga';
  arrival_time?: string;
  departure_time?: string;
  arrival_location?: string;
  tech_observations?: string;
  audit_id?: string;
  vendedor_name?: string;
  vendedor_commission?: number;
  plan_price?: number;
  created_at: string;
}

// --- Context ---
const AuthContext = createContext<{
  user: User | null;
  login: (id: string, password?: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
} | null>(null);

const useAuth = () => useContext(AuthContext)!;

// --- Components ---

const Button = ({ children, className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button 
    className={`px-4 py-2 rounded-lg font-medium transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none ${className}`}
    {...props}
  >
    {children}
  </button>
);

const Input = ({ label, ...props }: { label?: React.ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) => (
  <div className="flex flex-col gap-1 w-full">
    {label && <label className="text-sm font-medium text-gray-700">{label}</label>}
    <input 
      className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-white"
      {...props}
    />
  </div>
);

const Select = ({ label, options, ...props }: { label?: string, options: { label: string, value: string }[] } & React.SelectHTMLAttributes<HTMLSelectElement>) => (
  <div className="flex flex-col gap-1 w-full">
    {label && <label className="text-sm font-medium text-gray-700">{label}</label>}
    <select 
      className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-white"
      {...props}
    >
      {options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
    </select>
  </div>
);

const Card = ({ children, className, onClick }: { children: React.ReactNode, className?: string, onClick?: () => void, key?: any }) => (
  <div 
    onClick={onClick}
    className={`bg-white rounded-xl shadow-sm border border-gray-100 p-6 ${className} ${onClick ? 'cursor-pointer' : ''}`}
  >
    {children}
  </div>
);

const Badge = ({ children, variant = 'default' }: { children: React.ReactNode, variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' }) => {
  const styles = {
    default: 'bg-gray-100 text-gray-600',
    success: 'bg-green-100 text-green-600',
    warning: 'bg-yellow-100 text-yellow-600',
    danger: 'bg-red-100 text-red-600',
    info: 'bg-blue-100 text-blue-600',
  };
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${styles[variant]}`}>
      {children}
    </span>
  );
};

// --- Pages ---

const LoginPage = () => {
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const fullId = id.startsWith('JD') ? id : `JD${id}`;
      await login(fullId, password);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao fazer login');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 border border-gray-100"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-blue-200">
            <Wifi className="text-white w-10 h-10" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">JD TELECOM</h1>
          <p className="text-gray-500">GOLD FIBRA</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative">
            <label className="text-sm font-medium text-gray-700 mb-1 block">ID de Acesso</label>
            <div className="relative flex items-center">
              <span className="absolute left-4 text-gray-400 font-medium">JD</span>
              <input 
                type="text"
                placeholder="000000"
                maxLength={6}
                value={id.replace('JD', '')}
                onChange={(e) => setId(e.target.value.replace(/\D/g, ''))}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-gray-50"
                required
              />
            </div>
          </div>

          <Input 
            label="Senha" 
            type="password" 
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && <p className="text-red-500 text-sm text-center font-medium">{error}</p>}

          <Button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-200">
            Entrar no Sistema
          </Button>

          <div className="relative flex items-center py-2">
            <div className="flex-grow border-t border-gray-200"></div>
            <span className="flex-shrink mx-4 text-gray-400 text-xs uppercase">Acesso Rápido</span>
            <div className="flex-grow border-t border-gray-200"></div>
          </div>

          <Button 
            type="button" 
            onClick={() => {
              setId('000001');
              setPassword('admin123');
              setTimeout(() => {
                const form = document.querySelector('form');
                form?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
              }, 100);
            }}
            className="w-full bg-gray-100 text-gray-600 py-2 rounded-xl hover:bg-gray-200 text-sm"
          >
            Entrar como Administrador (JD000001)
          </Button>
        </form>
      </motion.div>
    </div>
  );
};

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [clients, setClients] = useState<Client[]>([]);

  useEffect(() => {
    if (user?.role === 'Administrador') {
      axios.get('/api/stats').then(res => setStats(res.data));
    }
    if (user?.role === 'Técnico') {
      axios.get('/api/orders').then(res => {
        setOrders(res.data.filter((o: Order) => o.status !== 'Finalizado' && o.status !== 'Cancelado'));
      });
    }
    if (user?.role === 'Vendedor') {
      Promise.all([
        axios.get('/api/clients'),
        axios.get('/api/orders')
      ]).then(([cliRes, ordRes]) => {
        setClients(cliRes.data);
        setOrders(ordRes.data);
      });
    }
  }, [user]);

  if (user?.role === 'Administrador') {
    return (
      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 rounded-lg text-blue-600">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Vendas Totais</p>
              <p className="text-2xl font-bold">{stats?.sales || 0}</p>
            </div>
          </Card>
          <Card className="flex items-center gap-4">
            <div className="p-3 bg-green-100 rounded-lg text-green-600">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Clientes Ativos</p>
              <p className="text-2xl font-bold">{stats?.activeClients || 0}</p>
            </div>
          </Card>
          <Card className="flex items-center gap-4">
            <div className="p-3 bg-yellow-100 rounded-lg text-yellow-600">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-gray-500">OS Pendentes</p>
              <p className="text-2xl font-bold">{stats?.pendingOS || 0}</p>
            </div>
          </Card>
          <Card className="flex items-center gap-4">
            <div className="p-3 bg-purple-100 rounded-lg text-purple-600">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Técnicos Ativos</p>
              <p className="text-2xl font-bold">{stats?.activeTecnicos || 0}</p>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Users className="text-blue-600" /> Desempenho por Vendedor
              </h3>
              <Link to="/users" className="text-sm text-blue-600 hover:underline">Gerenciar Comissões</Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b text-gray-400 text-xs uppercase tracking-wider">
                    <th className="pb-3 font-bold">Vendedor</th>
                    <th className="pb-3 font-bold">Vendas</th>
                    <th className="pb-3 font-bold">Valor Total</th>
                    <th className="pb-3 font-bold">Comissão (%)</th>
                    <th className="pb-3 font-bold">Est. Comissão</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {stats?.vendorStats?.map((v: any) => (
                    <tr key={v.id} className="text-sm">
                      <td className="py-4">
                        <p className="font-bold text-gray-900">{v.name}</p>
                        <p className="text-xs text-gray-500 font-mono">{v.id}</p>
                      </td>
                      <td className="py-4 font-medium">{v.sales_count}</td>
                      <td className="py-4 font-medium">R$ {v.total_value.toFixed(2)}</td>
                      <td className="py-4 font-medium">{v.commission_rate}%</td>
                      <td className="py-4 font-bold text-green-600">
                        R$ {(v.total_value * (v.commission_rate / 100)).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card>
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
              <Truck className="text-purple-600" /> Status dos Técnicos
            </h3>
            <div className="space-y-4">
              {stats?.techStats?.map((t: any) => (
                <div key={t.id} className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-bold text-gray-900">{t.name}</p>
                      <p className="text-[10px] text-gray-500 font-mono">{t.id}</p>
                    </div>
                    <Badge variant={t.status === 'Ativo' ? 'success' : 'danger'}>{t.status}</Badge>
                  </div>
                  <div className="flex justify-between text-xs mt-3">
                    <span className="text-gray-500">Total OS: <b>{t.total_orders}</b></span>
                    <span className="text-blue-600 font-bold">Pendentes: {t.pending_orders}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2">
                    <div 
                      className="bg-blue-600 h-1.5 rounded-full" 
                      style={{ width: `${t.total_orders > 0 ? (1 - (t.pending_orders / t.total_orders)) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card>
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
              <ClipboardList className="text-yellow-600" /> Acompanhamento de Instalação
            </h3>
            <div className="space-y-3">
              {stats?.installationProgress?.map((p: any) => (
                <div key={p.status} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${
                      p.status === 'Finalizado' ? 'bg-green-500' : 
                      p.status === 'Cancelado' ? 'bg-red-500' : 
                      p.status === 'Pendente' ? 'bg-yellow-500' : 'bg-blue-500'
                    }`}></div>
                    <span className="text-sm font-medium">{p.status}</span>
                  </div>
                  <span className="font-bold">{p.count}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h3 className="text-lg font-bold mb-4">Ações Rápidas</h3>
            <div className="grid grid-cols-2 gap-4">
              <Link to="/clients" className="p-4 border rounded-xl hover:bg-gray-50 flex flex-col items-center gap-2 transition-all group">
                <Users className="text-blue-600 group-hover:scale-110 transition-transform" />
                <span className="text-sm font-medium">Clientes</span>
              </Link>
              <Link to="/orders" className="p-4 border rounded-xl hover:bg-gray-50 flex flex-col items-center gap-2 transition-all group">
                <ClipboardList className="text-green-600 group-hover:scale-110 transition-transform" />
                <span className="text-sm font-medium">Ordens</span>
              </Link>
              <Link to="/users" className="p-4 border rounded-xl hover:bg-gray-50 flex flex-col items-center gap-2 transition-all group">
                <UserCircle className="text-purple-600 group-hover:scale-110 transition-transform" />
                <span className="text-sm font-medium">Usuários</span>
              </Link>
              <Link to="/reports" className="p-4 border rounded-xl hover:bg-gray-50 flex flex-col items-center gap-2 transition-all group">
                <FileText className="text-red-600 group-hover:scale-110 transition-transform" />
                <span className="text-sm font-medium">Relatórios</span>
              </Link>
            </div>
          </Card>

          <Card>
            <h3 className="text-lg font-bold mb-4">Status do Sistema</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-sm">Servidor</span>
                <Badge variant="success">Online</Badge>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-sm">Banco de Dados</span>
                <Badge variant="success">Conectado</Badge>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-sm">Último Backup</span>
                <span className="text-xs text-gray-500">Hoje, 12:00</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  if (user?.role === 'Técnico') {
    const myOrders = orders.filter(o => o.tecnico_id === user.id);
    const toReceive = myOrders.filter(o => o.payment_status_tecnico === 'Pendente' && o.status === 'Finalizado').reduce((acc, o) => acc + (o.tecnico_value || 0), 0);
    const received = myOrders.filter(o => o.payment_status_tecnico === 'Pago').reduce((acc, o) => acc + (o.tecnico_value || 0), 0);

    return (
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-900">Olá, {user?.name}</h2>
          <p className="text-gray-500">Você tem {myOrders.filter(o => o.status !== 'Finalizado' && o.status !== 'Cancelado').length} ordens de serviço pendentes para hoje.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="flex items-center gap-4 bg-linear-to-r from-blue-600 to-blue-700 text-white border-0">
            <div className="p-3 bg-white/20 rounded-lg">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-blue-100">A Receber (Serviços)</p>
              <p className="text-2xl font-bold">R$ {toReceive.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
            </div>
          </Card>
          <Card className="flex items-center gap-4 bg-linear-to-r from-green-600 to-green-700 text-white border-0">
            <div className="p-3 bg-white/20 rounded-lg">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-green-100">Total Recebido</p>
              <p className="text-2xl font-bold">R$ {received.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <ClipboardList className="text-blue-600" /> Minhas Ordens Pendentes
          </h3>
          {orders.length > 0 ? (
            <div className="grid grid-cols-1 gap-4">
              {orders.map(o => (
                <Card key={o.id} className="hover:border-blue-200 transition-all">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-lg">#{o.id} - {o.client_name}</span>
                        <Badge variant={o.status === 'Pendente' ? 'warning' : 'info'}>{o.status}</Badge>
                      </div>
                      <p className="text-sm text-gray-500 flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {o.client_address}
                      </p>
                      <p className="text-xs text-blue-600 font-bold mt-2 uppercase tracking-wider">{o.plan_name}</p>
                    </div>
                    <Link to="/orders">
                      <Button className="bg-blue-600 text-white text-sm">Gerenciar</Button>
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="text-center py-12">
              <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-4 opacity-20" />
              <p className="text-gray-500">Nenhuma ordem pendente no momento.</p>
            </Card>
          )}
        </div>
      </div>
    );
  }

  if (user?.role === 'Vendedor') {
    const mySales = clients.filter(c => c.vendedor_id === user.id);
    const myOrders = orders.filter(o => mySales.some(s => s.id === o.client_id));
    const installedSales = myOrders.filter(o => o.status === 'Finalizado').length;
    const pendingSales = myOrders.filter(o => o.status !== 'Finalizado' && o.status !== 'Cancelado').length;

    const toReceive = mySales.filter(c => c.payment_status_vendedor === 'Pendente').reduce((acc, c) => acc + (c.vendedor_value || 0), 0);
    const received = mySales.filter(c => c.payment_status_vendedor === 'Pago').reduce((acc, c) => acc + (c.vendedor_value || 0), 0);

    return (
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-900">Olá, {user?.name}</h2>
          <p className="text-gray-500">Acompanhe o status das suas vendas e comissões.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="flex items-center gap-4 bg-linear-to-r from-purple-600 to-purple-700 text-white border-0">
            <div className="p-3 bg-white/20 rounded-lg">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-purple-100">Comissões a Receber</p>
              <p className="text-2xl font-bold">R$ {toReceive.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
            </div>
          </Card>
          <Card className="flex items-center gap-4 bg-linear-to-r from-green-600 to-green-700 text-white border-0">
            <div className="p-3 bg-white/20 rounded-lg">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-green-100">Comissões Recebidas</p>
              <p className="text-2xl font-bold">R$ {received.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 rounded-lg text-blue-600">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Minhas Vendas</p>
              <p className="text-2xl font-bold">{mySales.length}</p>
            </div>
          </Card>
          <Card className="flex items-center gap-4">
            <div className="p-3 bg-green-100 rounded-lg text-green-600">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Instalados</p>
              <p className="text-2xl font-bold">{installedSales}</p>
            </div>
          </Card>
          <Card className="flex items-center gap-4">
            <div className="p-3 bg-yellow-100 rounded-lg text-yellow-600">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Aguardando Instalação</p>
              <p className="text-2xl font-bold">{pendingSales}</p>
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <ClipboardList className="text-blue-600" /> Status das Minhas Vendas
          </h3>
          <div className="grid grid-cols-1 gap-4">
            {myOrders.length > 0 ? myOrders.map(o => (
              <Card key={o.id} className="hover:border-blue-200 transition-all">
                <div className="flex justify-between items-center">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-lg">{o.client_name} <span className="text-gray-400 text-sm font-normal">(ID: {o.client_id})</span></span>
                      <Badge variant={o.status === 'Finalizado' ? 'success' : o.status === 'Cancelado' ? 'danger' : 'warning'}>
                        {o.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-500">{o.plan_name} - {o.client_address}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-400">Pagamento</p>
                    <Badge variant={o.payment_status === 'Paga' ? 'success' : 'warning'}>
                      {o.payment_status}
                    </Badge>
                  </div>
                </div>
              </Card>
            )) : (
              <Card className="text-center py-12">
                <p className="text-gray-500">Você ainda não possui vendas registradas.</p>
              </Card>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-[60vh] text-center">
      <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mb-6">
        <UserCircle className="w-10 h-10 text-blue-600" />
      </div>
      <h2 className="text-2xl font-bold text-gray-900">Bem-vindo, {user?.name}</h2>
      <p className="text-gray-500 mt-2">Você está logado como {user?.role}.</p>
    </div>
  );
};

const UsersPage = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [formData, setFormData] = useState({ name: '', role: 'Vendedor' as Role, password: '', phone: '' });

  const fetchUsers = () => axios.get('/api/users').then(res => setUsers(res.data));
  useEffect(() => { fetchUsers(); }, []);

  const handleDelete = async (id: string) => {
    if (confirm('Deseja realmente excluir este usuário? Esta ação não pode ser desfeita.')) {
      try {
        await axios.delete(`/api/users/${id}`);
        fetchUsers();
      } catch (err: any) {
        alert(err.response?.data?.message || 'Erro ao excluir usuário');
      }
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await axios.post('/api/users', formData);
    setShowAdd(false);
    setFormData({ name: '', role: 'Vendedor', password: '', phone: '' });
    fetchUsers();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Gestão de Usuários</h2>
        <Button onClick={() => setShowAdd(true)} className="bg-blue-600 text-white flex items-center gap-2">
          <Plus className="w-4 h-4" /> Novo Usuário
        </Button>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[600px]">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">ID</th>
              <th className="px-6 py-4 text-sm font-semibold text-gray-600">Nome</th>
              <th className="px-6 py-4 text-sm font-semibold text-gray-600">Função</th>
              <th className="px-6 py-4 text-sm font-semibold text-gray-600">Comissão (%)</th>
              <th className="px-6 py-4 text-sm font-semibold text-gray-600">Status</th>
              <th className="px-6 py-4 text-sm font-semibold text-gray-600 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {users.map(u => (
              <tr key={u.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-mono text-sm font-bold text-blue-600">{u.id}</td>
                <td className="px-6 py-4">{u.name}</td>
                <td className="px-6 py-4">
                  <Badge variant={u.role === 'Administrador' ? 'danger' : u.role === 'Vendedor' ? 'info' : 'warning'}>
                    {u.role}
                  </Badge>
                </td>
                <td className="px-6 py-4">
                  {u.role === 'Vendedor' ? (
                    <div className="flex items-center gap-2">
                      <input 
                        type="number" 
                        className="w-16 px-2 py-1 border rounded text-sm"
                        defaultValue={u.commission_rate || 0}
                        onBlur={async (e) => {
                          const val = parseFloat(e.target.value);
                          if (!isNaN(val)) {
                            await axios.put(`/api/users/${u.id}/commission`, { commission_rate: val });
                            fetchUsers();
                          }
                        }}
                      />
                      <span className="text-gray-400">%</span>
                    </div>
                  ) : '-'}
                </td>
                <td className="px-6 py-4">
                  <Badge variant={u.status === 'Ativo' ? 'success' : 'danger'}>{u.status}</Badge>
                </td>
                <td className="px-6 py-4 text-right">
                  <button 
                    onClick={() => handleDelete(u.id)} 
                    className="text-red-400 hover:text-red-600 transition-colors p-2"
                    title="Excluir Usuário"
                  >
                    <XCircle className="w-5 h-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </Card>

      <AnimatePresence>
        {showAdd && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.9 }} 
              className="bg-white rounded-2xl p-8 w-full max-w-md max-h-[90vh] overflow-y-auto"
            >
              <h3 className="text-xl font-bold mb-6">Cadastrar Novo Usuário</h3>
              <form onSubmit={handleAdd} className="space-y-4">
                <Input label="Nome Completo" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                <Input label="Telefone / WhatsApp" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
                <Select label="Função" options={[
                  { label: 'Vendedor', value: 'Vendedor' },
                  { label: 'Técnico', value: 'Técnico' },
                  { label: 'Administrador', value: 'Administrador' }
                ]} value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value as Role })} />
                <Input label="Senha de Acesso" type="password" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} required />
                <div className="flex gap-4 mt-8">
                  <Button type="button" onClick={() => setShowAdd(false)} className="flex-1 bg-gray-100">Cancelar</Button>
                  <Button type="submit" className="w-full bg-blue-600 text-white">Cadastrar</Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const ClientsPage = () => {
  const { user } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [showEditFinance, setShowEditFinance] = useState<Client | null>(null);
  const [financeData, setFinanceData] = useState({ vendedor_value: 0, payment_status_vendedor: 'Pendente' as any });
  const [loadingCEP, setLoadingCEP] = useState(false);
  const [formData, setFormData] = useState({
    name: '', cpf: '', birth_date: '', whatsapp: '', email: '', cep: '', 
    street: '', number: '', neighborhood: '', city: '', state: '',
    plan_id: '', billing_day: 5, service_period: 'Manhã' as 'Manhã' | 'Tarde'
  });

  const fetchClients = () => axios.get('/api/clients').then(res => setClients(res.data));
  const fetchPlans = () => axios.get('/api/plans').then(res => setPlans(res.data));
  
  const generateClientPDF = (client: Client) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    
    // Header
    doc.setFillColor(37, 99, 235);
    doc.rect(0, 0, pageWidth, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('JD TELECOM - GOLD FIBRA', 14, 20);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('RELATÓRIO DETALHADO DO CLIENTE', 14, 30);
    
    // Client Info Section
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Dados Pessoais', 14, 55);
    doc.setDrawColor(200, 200, 200);
    doc.line(14, 57, pageWidth - 14, 57);
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const personalData = [
      ['Nome:', client.name],
      ['CPF:', client.cpf],
      ['Data de Nascimento:', client.birth_date ? format(new Date(client.birth_date), 'dd/MM/yyyy') : '-'],
      ['WhatsApp:', client.whatsapp],
      ['E-mail:', client.email || '-'],
      ['Status:', client.status],
      ['Vendedor:', client.vendedor_name || '-'],
      ['Data de Cadastro:', format(new Date(client.created_at), 'dd/MM/yyyy HH:mm')]
    ];
    
    autoTable(doc, {
      startY: 60,
      body: personalData,
      theme: 'plain',
      styles: { cellPadding: 2, fontSize: 10 },
      columnStyles: { 0: { fontStyle: 'bold', cellWidth: 40 } }
    });
    
    // Address Section
    const currentY = (doc as any).lastAutoTable.finalY + 10;
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Endereço de Instalação', 14, currentY);
    doc.line(14, currentY + 2, pageWidth - 14, currentY + 2);
    
    const addressData = [
      ['CEP:', client.cep],
      ['Rua:', client.street],
      ['Número:', client.number],
      ['Bairro:', client.neighborhood],
      ['Cidade:', client.city],
      ['Estado:', client.state]
    ];
    
    autoTable(doc, {
      startY: currentY + 5,
      body: addressData,
      theme: 'plain',
      styles: { cellPadding: 2, fontSize: 10 },
      columnStyles: { 0: { fontStyle: 'bold', cellWidth: 40 } }
    });
    
    // Plan Section
    const planY = (doc as any).lastAutoTable.finalY + 10;
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Plano e Atendimento', 14, planY);
    doc.line(14, planY + 2, pageWidth - 14, planY + 2);
    
    const planData = [
      ['Plano:', client.plan_name || 'Nenhum'],
      ['Velocidade:', client.plan_speed || '-'],
      ['Valor Mensal:', client.plan_price ? `R$ ${client.plan_price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : '-'],
      ['Dia de Vencimento:', client.billing_day.toString()],
      ['Período de Atendimento:', client.service_period || 'Manhã']
    ];
    
    autoTable(doc, {
      startY: planY + 5,
      body: planData,
      theme: 'plain',
      styles: { cellPadding: 2, fontSize: 10 },
      columnStyles: { 0: { fontStyle: 'bold', cellWidth: 40 } }
    });
    
    // Footer
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text('Documento gerado pelo sistema JD Telecom - Gold Fibra', pageWidth / 2, 285, { align: 'center' });
    
    doc.save(`Relatorio_Cliente_${client.id}_${client.name.replace(/ /g, '_')}.pdf`);
  };
  
  useEffect(() => { 
    fetchClients(); 
    fetchPlans();
  }, []);

  const formatCEP = (value: string) => {
    return value.replace(/\D/g, '').replace(/^(\d{5})(\d)/, '$1-$2').substring(0, 9);
  };

  const formatCPF = (value: string) => {
    return value.replace(/\D/g, '')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})/, '$1-$2')
      .substring(0, 14);
  };

  const formatPhone = (value: string) => {
    return value.replace(/\D/g, '')
      .replace(/(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{5})(\d)/, '$1-$2')
      .substring(0, 15);
  };

  const handleCEP = async (cep: string) => {
    const cleanCEP = cep.replace(/\D/g, '');
    if (cleanCEP.length === 8) {
      setLoadingCEP(true);
      try {
        const res = await axios.get(`https://viacep.com.br/ws/${cleanCEP}/json/`);
        if (!res.data.erro) {
          setFormData(prev => ({ 
            ...prev, 
            street: res.data.logradouro,
            neighborhood: res.data.bairro,
            city: res.data.localidade,
            state: res.data.uf
          }));
        } else {
          alert('CEP não encontrado.');
        }
      } catch (e) {
        alert('Erro ao buscar CEP.');
      } finally {
        setLoadingCEP(false);
      }
    }
  };

  const handleEditFinance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showEditFinance) return;
    await axios.put(`/api/clients/${showEditFinance.id}/finance`, financeData);
    setShowEditFinance(null);
    fetchClients();
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('/api/clients', formData);
      setShowAdd(false);
      setFormData({
        name: '', cpf: '', birth_date: '', whatsapp: '', email: '', cep: '', 
        street: '', number: '', neighborhood: '', city: '', state: '',
        plan_id: '', billing_day: 5, service_period: 'Manhã'
      });
      fetchClients();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Erro ao cadastrar cliente');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Gestão de Clientes</h2>
        {(user?.role === 'Administrador' || user?.role === 'Vendedor') && (
          <Button onClick={() => setShowAdd(true)} className="bg-blue-600 text-white flex items-center gap-2">
            <Plus className="w-4 h-4" /> Novo Cliente
          </Button>
        )}
      </div>

      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[800px]">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">ID</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Nome</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">WhatsApp</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">E-mail</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Endereço</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Plano</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Status</th>
                {user?.role === 'Administrador' && <th className="px-6 py-4 text-sm font-semibold text-gray-600">Financeiro</th>}
                {user?.role === 'Administrador' && <th className="px-6 py-4 text-sm font-semibold text-gray-600">Vendedor</th>}
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {clients.map(c => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-mono font-bold text-blue-600">#{c.id}</td>
                  <td className="px-6 py-4 font-medium">{c.name}</td>
                  <td className="px-6 py-4">{c.whatsapp}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{c.email || '-'}</td>
                  <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                    {c.street}, {c.number} - {c.neighborhood}, {c.city}/{c.state}
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant="info">{c.plan_name || 'Nenhum'}</Badge>
                  </td>
                  <td className="px-6 py-4">
                    {user?.role === 'Administrador' ? (
                      <select 
                        className="text-xs font-bold uppercase px-2 py-1 rounded-full border-none focus:ring-2 focus:ring-blue-500 cursor-pointer bg-gray-50"
                        value={c.status}
                        onChange={async (e) => {
                          const newStatus = e.target.value;
                          await axios.put(`/api/clients/${c.id}/status`, { status: newStatus });
                          fetchClients();
                        }}
                      >
                        <option value="Pendente">Pendente</option>
                        <option value="Ativo">Ativo</option>
                        <option value="Bloqueado">Bloqueado</option>
                        <option value="Cancelado">Cancelado</option>
                      </select>
                    ) : (
                      <Badge variant={c.status === 'Ativo' ? 'success' : c.status === 'Pendente' ? 'warning' : 'danger'}>
                        {c.status}
                      </Badge>
                    )}
                  </td>
                  {user?.role === 'Administrador' && (
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-sm">R$ {c.vendedor_value?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                        <button 
                          onClick={() => {
                            setShowEditFinance(c);
                            setFinanceData({ 
                              vendedor_value: c.vendedor_value || 0, 
                              payment_status_vendedor: c.payment_status_vendedor || 'Pendente' 
                            });
                          }}
                          className="text-[10px] text-purple-600 hover:underline text-left"
                        >
                          Editar ({c.payment_status_vendedor})
                        </button>
                      </div>
                    </td>
                  )}
                  {user?.role === 'Administrador' && <td className="px-6 py-4 text-sm">{c.vendedor_name}</td>}
                  <td className="px-6 py-4 text-sm">
                    <Button onClick={() => generateClientPDF(c)} className="bg-gray-50 text-gray-600 text-xs flex items-center gap-1 hover:bg-gray-100">
                      <Download className="w-3 h-3" /> Relatório
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
        </table>
        </div>
      </Card>

      <AnimatePresence>
        {showAdd && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.9 }} 
              className="bg-white rounded-2xl p-8 w-full max-w-2xl my-8 max-h-[90vh] overflow-y-auto"
            >
              <h3 className="text-xl font-bold mb-6">Cadastrar Novo Cliente</h3>
              <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <h4 className="font-bold text-blue-600 border-b pb-1 mb-4">Dados Pessoais</h4>
                </div>
                <Input label="Nome Completo" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                <Input label="CPF" value={formData.cpf} onChange={e => setFormData({ ...formData, cpf: formatCPF(e.target.value) })} required placeholder="000.000.000-00" />
                <Input label="Data Nascimento" type="date" value={formData.birth_date} onChange={e => setFormData({ ...formData, birth_date: e.target.value })} required />
                <Input label="WhatsApp" value={formData.whatsapp} onChange={e => setFormData({ ...formData, whatsapp: formatPhone(e.target.value) })} required placeholder="(00) 00000-0000" />
                <Input label="E-mail" type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} placeholder="exemplo@email.com" />
                
                <div className="md:col-span-2">
                  <h4 className="font-bold text-blue-600 border-b pb-1 mb-4 mt-2">Endereço</h4>
                </div>
                <div className="relative">
                  <Input label="CEP" value={formData.cep} onChange={e => { 
                    const val = formatCEP(e.target.value);
                    setFormData({ ...formData, cep: val }); 
                    handleCEP(val); 
                  }} required placeholder="00000-000" />
                  {loadingCEP && (
                    <div className="absolute right-3 top-9">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                    </div>
                  )}
                </div>
                <Input label="Rua" value={formData.street} onChange={e => setFormData({ ...formData, street: e.target.value })} required />
                <Input label="Número" value={formData.number} onChange={e => setFormData({ ...formData, number: e.target.value })} required />
                <Input label="Bairro" value={formData.neighborhood} onChange={e => setFormData({ ...formData, neighborhood: e.target.value })} required />
                <Input label="Cidade" value={formData.city} onChange={e => setFormData({ ...formData, city: e.target.value })} required />
                <Input label="Estado (UF)" value={formData.state} onChange={e => setFormData({ ...formData, state: e.target.value })} required />

                <div className="md:col-span-2">
                  <h4 className="font-bold text-blue-600 border-b pb-1 mb-4 mt-2">Plano e Faturamento</h4>
                </div>
                <Select label="Plano Contratado" options={[
                  { label: 'Selecione um plano', value: '' },
                  ...plans.map(p => ({ label: `${p.name} (${p.speed})`, value: p.id.toString() }))
                ]} value={formData.plan_id} onChange={e => setFormData({ ...formData, plan_id: e.target.value })} required />
                
                <Select label="Dia Vencimento" options={[
                  { label: '05', value: '5' },
                  { label: '10', value: '10' },
                  { label: '15', value: '15' },
                  { label: '20', value: '20' },
                  { label: '25', value: '25' }
                ]} value={formData.billing_day} onChange={e => setFormData({ ...formData, billing_day: parseInt(e.target.value) })} />

                <Select label="Período de Atendimento" options={[
                  { label: 'Manhã', value: 'Manhã' },
                  { label: 'Tarde', value: 'Tarde' }
                ]} value={formData.service_period} onChange={e => setFormData({ ...formData, service_period: e.target.value as any })} required />
                
                <div className="md:col-span-2 flex gap-4 mt-8">
                  <Button type="button" onClick={() => setShowAdd(false)} className="flex-1 bg-gray-100">Cancelar</Button>
                  <Button type="submit" className="flex-1 bg-blue-600 text-white">Cadastrar Cliente</Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {showEditFinance && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.9 }} 
              className="bg-white rounded-2xl p-8 w-full max-w-md"
            >
              <h3 className="text-xl font-bold mb-6">Editar Financeiro - {showEditFinance.name}</h3>
              <form onSubmit={handleEditFinance} className="space-y-4">
                <Input 
                  label="Valor da Comissão (R$)" 
                  type="number" 
                  step="0.01"
                  value={financeData.vendedor_value} 
                  onChange={e => setFinanceData({ ...financeData, vendedor_value: parseFloat(e.target.value) })} 
                  required 
                />
                <div className="space-y-1">
                  <label className="text-sm font-bold text-gray-700">Status do Pagamento</label>
                  <select 
                    className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    value={financeData.payment_status_vendedor}
                    onChange={e => setFinanceData({ ...financeData, payment_status_vendedor: e.target.value as any })}
                    required
                  >
                    <option value="Pendente">Pendente</option>
                    <option value="Pago">Pago</option>
                  </select>
                </div>

                <div className="flex gap-4 mt-6">
                  <Button type="submit" className="flex-1 bg-purple-600 text-white py-3">Salvar</Button>
                  <Button type="button" onClick={() => setShowEditFinance(null)} className="flex-1 bg-gray-100 text-gray-600 py-3">Cancelar</Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const OrdersPage = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [tecnicos, setTecnicos] = useState<User[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [showManage, setShowManage] = useState<Order | null>(null);
  const [activeManageTab, setActiveManageTab] = useState<'status' | 'photos' | 'materials'>('status');
  const [showManobra, setShowManobra] = useState<Order | null>(null);
  const [showStatusManual, setShowStatusManual] = useState<Order | null>(null);
  const [showDetails, setShowDetails] = useState<Order | null>(null);
  const [showEdit, setShowEdit] = useState<Order | null>(null);
  const [showEditFinance, setShowEditFinance] = useState<Order | null>(null);
  const [financeData, setFinanceData] = useState({ tecnico_value: 0, payment_status_tecnico: 'Pendente' as any });
  
  const [formData, setFormData] = useState({
    client_id: '', plan_id: '', tecnico_id: '', installation_date: '', observations: '', audit_id: '', tecnico_value: 0
  });

  const [editData, setEditData] = useState({
    client_id: '', plan_id: '', tecnico_id: '', installation_date: '', observations: '', audit_id: '', tecnico_value: 0
  });

  const [manageData, setManageData] = useState({
    status: '' as any,
    photos: { 
      cto: '', 
      cto_closed: '', 
      cto_signal: '', 
      client_signal: '', 
      onu_location: '', 
      speed_test: '' 
    },
    materials: { esticador: 0, conector: 0, bucha: 0, fixa_cabo: 0, fita_isole: 0, parafuso: 0 },
    drop_metrage: '', num_initial: '', num_final: '', total_used: '',
    arrival_time: '', departure_time: '', arrival_location: '', tech_observations: ''
  });

  const [manobraTecnico, setManobraTecnico] = useState('');
  const [manualStatus, setManualStatus] = useState('');

  const fetchData = async () => {
    const [ordRes, cliRes, planRes, userRes] = await Promise.all([
      axios.get('/api/orders'),
      axios.get('/api/clients'),
      axios.get('/api/plans'),
      axios.get('/api/users')
    ]);
    setOrders(ordRes.data);
    setClients(cliRes.data);
    setPlans(planRes.data);
    setTecnicos(userRes.data.filter((u: User) => u.role === 'Técnico'));
  };

  useEffect(() => { fetchData(); }, []);

  useEffect(() => {
    if (showManage) {
      setManageData({
        status: showManage.status,
        photos: showManage.photos ? JSON.parse(showManage.photos) : { cto: '', cto_closed: '', cto_signal: '', client_signal: '', onu_location: '', speed_test: '' },
        materials: showManage.materials ? JSON.parse(showManage.materials) : { esticador: 0, conector: 0, bucha: 0, fixa_cabo: 0, fita_isole: 0, parafuso: 0 },
        drop_metrage: showManage.drop_metrage || '',
        num_initial: showManage.num_initial || '',
        num_final: showManage.num_final || '',
        total_used: showManage.total_used || '',
        arrival_time: showManage.arrival_time || '',
        departure_time: showManage.departure_time || '',
        arrival_location: showManage.arrival_location || '',
        tech_observations: showManage.tech_observations || ''
      });
    }
  }, [showManage]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('/api/orders', formData);
      alert('Ordem de Serviço criada com sucesso e atribuída ao técnico!');
      setShowAdd(false);
      fetchData();
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Erro ao criar Ordem de Serviço';
      alert(msg);
    }
  };

  const handlePhoto = (key: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setManageData(prev => ({
          ...prev,
          photos: { ...prev.photos, [key]: reader.result as string }
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleManage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!showManage) return;
    
    let updatedData = { ...manageData };

    // Capture Arrival Info (Mandatory Location)
    if (manageData.status === 'Em execução' && !showManage.arrival_time) {
      updatedData.arrival_time = new Date().toISOString();
      try {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { 
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0 
          });
        });
        updatedData.arrival_location = JSON.stringify({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        });
      } catch (err) {
        console.error("Erro ao capturar localização:", err);
        alert("ERRO: A localização é OBRIGATÓRIA para iniciar a execução da ordem. Por favor, ative o GPS e permita o acesso.");
        return;
      }
    }

    // Capture Departure Info
    if ((manageData.status === 'Finalizado' || manageData.status === 'Cancelado') && !showManage.departure_time) {
      updatedData.departure_time = new Date().toISOString();
    }

    // Validation for Finalizado
    if (manageData.status === 'Finalizado') {
      const hasMaterials = Object.values(manageData.materials).some(v => (v as number) > 0) || manageData.drop_metrage;
      if (!hasMaterials) {
        alert("ERRO: Você deve informar os materiais utilizados (Baixa de Material) para finalizar a ordem.");
        return;
      }

      // Check photos
      const requiredPhotos = ['cto', 'cto_closed', 'cto_signal', 'client_signal', 'speed_test', 'onu_location'];
      const missingPhotos = requiredPhotos.filter(key => !(manageData.photos as any)[key]);
      if (missingPhotos.length > 0) {
        alert("ERRO: Todas as fotos são obrigatórias para finalizar a ordem.");
        return;
      }
    }

    const payload = {
      ...updatedData,
      photos: JSON.stringify(updatedData.photos),
      materials: JSON.stringify(updatedData.materials)
    };

    await axios.put(`/api/orders/${showManage.id}/status`, payload);
    
    if (manageData.status === 'Finalizado') {
      const order = orders.find(o => o.id === showManage.id);
      const value = order?.tecnico_value || 0;
      
      // Calculate total pending including the one we just finished
      const totalPending = orders
        .filter(o => o.payment_status_tecnico === 'Pendente' && (o.status === 'Finalizado' || o.id === showManage.id))
        .reduce((acc, o) => acc + (o.tecnico_value || 0), 0);

      alert(`Ordem de Serviço finalizada com sucesso!\n\nValor deste serviço: R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\nTotal acumulado a receber: R$ ${totalPending.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`);
    }

    setShowManage(null);
    fetchData();
  };

  const handleStatusUpdate = async (id: number, status: string) => {
    await axios.put(`/api/orders/${id}/status`, { status });
    fetchData();
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showEdit) return;
    try {
      await axios.put(`/api/orders/${showEdit.id}`, editData);
      alert('Ordem de Serviço atualizada com sucesso!');
      setShowEdit(null);
      fetchData();
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Erro ao atualizar Ordem de Serviço';
      alert(msg);
    }
  };

  const handleEditFinance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showEditFinance) return;
    try {
      await axios.put(`/api/orders/${showEditFinance.id}/finance`, financeData);
      setShowEditFinance(null);
      fetchData();
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Erro ao atualizar financeiro';
      alert(msg);
    }
  };

  const handleManobra = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showManobra) return;
    try {
      await axios.put(`/api/orders/${showManobra.id}/tecnico`, { tecnico_id: manobraTecnico });
      alert('Técnico alterado com sucesso! A OS agora está disponível no login do novo técnico.');
      setShowManobra(null);
      fetchData();
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Erro ao realizar manobra';
      alert(msg);
    }
  };

  const handleManualStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showStatusManual) return;
    try {
      await axios.put(`/api/orders/${showStatusManual.id}/status`, { status: manualStatus });
      setShowStatusManual(null);
      fetchData();
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Erro ao atualizar status';
      alert(msg);
    }
  };

  const generateOSPDF = (order: Order) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    
    // Header
    doc.setFillColor(37, 99, 235);
    doc.rect(0, 0, pageWidth, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text('JD TELECOM - GOLD FIBRA', 14, 25);
    doc.setFontSize(12);
    doc.text(`ORDEM DE SERVIÇO #${order.id}`, pageWidth - 60, 25);
    
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.text('DADOS DO CLIENTE', 14, 55);
    doc.line(14, 57, 60, 57);
    
    doc.setFontSize(10);
    doc.text(`Nome: ${order.client_name} (ID: ${order.client_id})`, 14, 65);
    doc.text(`CPF: ${order.client_cpf || 'N/A'}`, 14, 72);
    doc.text(`WhatsApp: ${order.client_whatsapp || 'N/A'}`, 14, 79);
    doc.text(`Endereço: ${order.client_address}`, 14, 86);
    
    doc.setFontSize(14);
    doc.text('DADOS DO SERVIÇO', 14, 105);
    doc.line(14, 107, 60, 107);
    
    doc.setFontSize(10);
    doc.text(`Plano: ${order.plan_name} (${order.plan_speed || ''})`, 14, 115);
    doc.text(`Técnico: ${order.tecnico_name || 'Não atribuído'}`, 14, 122);
    doc.text(`Data Agendada: ${format(new Date(order.installation_date), 'dd/MM/yyyy')}`, 14, 129);
    doc.text(`Período: ${order.service_period || 'Manhã'}`, 14, 136);
    doc.text(`Status: ${order.status}`, 14, 143);
    
    doc.setFontSize(14);
    doc.text('OBSERVAÇÕES', 14, 160);
    doc.line(14, 162, 50, 162);
    doc.setFontSize(10);
    const splitObs = doc.splitTextToSize(order.observations || 'Nenhuma observação.', pageWidth - 28);
    doc.text(splitObs, 14, 170);

    if (order.materials) {
      try {
        const mats = JSON.parse(order.materials);
        const hasMaterials = Object.values(mats).some(v => (v as number) > 0) || order.drop_metrage;
        
        if (hasMaterials) {
          doc.setFontSize(14);
          doc.text('MATERIAIS UTILIZADOS', 14, 195);
          doc.line(14, 197, 70, 197);
          doc.setFontSize(10);
          doc.text(`Metragem DROP: ${order.drop_metrage || 0}m`, 14, 205);
          doc.text(`Esticadores: ${mats.esticador || 0}`, 14, 212);
          doc.text(`Conectores: ${mats.conector || 0}`, 14, 219);
          doc.text(`Buchas: ${mats.bucha || 0}`, 14, 226);
          doc.text(`Fixa Cabos: ${mats.fixa_cabo || 0}`, 14, 233);
          doc.text(`Fita Isolante: ${mats.fita_isole || 0}`, 14, 240);
          doc.text(`Parafusos: ${mats.parafuso || 0}`, 14, 247);
        }
      } catch (e) {}
    }

    if (order.tech_observations || order.arrival_time) {
      doc.addPage();
      doc.setFillColor(37, 99, 235);
      doc.rect(0, 0, pageWidth, 20, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(14);
      doc.text('RELATÓRIO TÉCNICO DE EXECUÇÃO', 14, 13);
      
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(10);
      if (order.arrival_time) doc.text(`Chegada: ${format(new Date(order.arrival_time), 'dd/MM/yyyy HH:mm')}`, 14, 30);
      if (order.departure_time) doc.text(`Saída: ${format(new Date(order.departure_time), 'dd/MM/yyyy HH:mm')}`, 14, 37);
      
      doc.setFontSize(12);
      doc.text('OBSERVAÇÕES DO TÉCNICO:', 14, 50);
      doc.setFontSize(10);
      const splitTechObs = doc.splitTextToSize(order.tech_observations || 'Nenhuma observação técnica.', pageWidth - 28);
      doc.text(splitTechObs, 14, 58);
    }

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text('Documento gerado pelo sistema JD Telecom - Gold Fibra', pageWidth / 2, 285, { align: 'center' });
    
    doc.save(`OS_${order.id}_${order.client_name.replace(/ /g, '_')}.pdf`);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Ordens de Serviço</h2>
        <div className="flex items-center gap-4">
          {user?.role === 'Técnico' && (
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-100 px-3 py-1.5 rounded-lg shadow-sm">
              <DollarSign className="w-4 h-4 text-amber-600" />
              <div className="flex flex-col">
                <span className="text-[10px] text-amber-700 font-bold uppercase leading-none">Saldo a Receber</span>
                <span className="text-sm font-bold text-amber-600">
                  R$ {orders.filter(o => o.payment_status_tecnico === 'Pendente' && o.status === 'Finalizado').reduce((acc, o) => acc + (o.tecnico_value || 0), 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          )}
          {user?.role === 'Administrador' && (
            <Button onClick={() => setShowAdd(true)} className="bg-blue-600 text-white flex items-center gap-2">
              <Plus className="w-4 h-4" /> Nova OS
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {orders.map(o => (
          <Card key={o.id} className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-bold text-lg">#{o.id} - {o.client_name} <span className="text-gray-400 text-sm font-normal">(ID Cliente: {o.client_id})</span></span>
                {o.audit_id && <span className="bg-linear-to-r from-blue-600 to-purple-600 text-white text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider shadow-sm">ID GOLD FIBRA: {o.audit_id}</span>}
                <Badge variant={
                  o.status === 'Finalizado' ? 'success' : 
                  o.status === 'Cancelado' ? 'danger' : 
                  o.status === 'Pendente' ? 'warning' : 'info'
                }>
                  {o.status}
                </Badge>
              </div>
              <p className="text-sm text-gray-500 flex items-center gap-1">
                <MapPin className="w-3 h-3" /> {o.client_address}
              </p>
              <p className="text-sm text-blue-600 flex items-center gap-1 mt-1">
                <Phone className="w-3 h-3" /> {o.client_whatsapp}
              </p>
              <div className="flex gap-4 mt-2 text-xs font-medium text-gray-600">
                <span className="flex items-center gap-1"><Package className="w-3 h-3" /> {o.plan_name} ({o.plan_speed})</span>
                <span className="flex items-center gap-1">
                  <UserCircle className="w-3 h-3" /> Técnico: {o.tecnico_name || 'Não atribuído'}
                  {o.tecnico_phone && (
                    <a href={`https://wa.me/55${o.tecnico_phone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="text-green-600 hover:text-green-700 ml-1">
                      <Phone className="w-3 h-3" />
                    </a>
                  )}
                </span>
                <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {format(new Date(o.installation_date), 'dd/MM/yyyy')}</span>
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {o.service_period || 'Manhã'}</span>
              </div>
            </div>

            <div className="flex gap-2 w-full md:w-auto">
              {user?.role === 'Administrador' && (
                <div className="flex flex-col items-end mr-2">
                  <span className="font-bold text-sm text-green-600">R$ {o.tecnico_value?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  <button 
                    onClick={() => {
                      setShowEditFinance(o);
                      setFinanceData({ 
                        tecnico_value: o.tecnico_value || 0, 
                        payment_status_tecnico: o.payment_status_tecnico || 'Pendente' 
                      });
                    }}
                    className="text-[10px] text-purple-600 hover:underline"
                  >
                    Financeiro ({o.payment_status_tecnico})
                  </button>
                </div>
              )}
              <Button onClick={() => generateOSPDF(o)} className="bg-gray-50 text-gray-600 text-sm flex items-center gap-1">
                <Download className="w-4 h-4" /> PDF
              </Button>
              <Button onClick={() => setShowDetails(o)} className="bg-blue-50 text-blue-600 text-sm">Ver Detalhes</Button>
              {(user?.role === 'Administrador' || user?.role === 'Vendedor') && o.tecnico_phone && (
                <a 
                  href={`https://wa.me/55${o.tecnico_phone.replace(/\D/g, '')}?text=${encodeURIComponent(
                    `*JD TELECOM - NOVA OS ATRIBUÍDA*\n\n` +
                    `*OS:* #${o.id}\n` +
                    `*Cliente:* ${o.client_name}\n` +
                    `*Endereço:* ${o.client_address}\n` +
                    `*Plano:* ${o.plan_name} (${o.plan_speed})\n` +
                    `*Data:* ${format(new Date(o.installation_date), 'dd/MM/yyyy')}\n` +
                    `*Obs:* ${o.observations || 'Nenhuma'}`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-green-50 text-green-600 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-green-100 transition-colors"
                >
                  <MessageSquare className="w-4 h-4" /> Enviar p/ Técnico
                </a>
              )}
              {user?.role === 'Técnico' && o.status !== 'Finalizado' && o.status !== 'Cancelado' && (
                <Button 
                  onClick={() => {
                    setShowManage(o);
                    setManageData({
                      status: o.status,
                      photos: o.photos ? JSON.parse(o.photos) : { cto: '', cto_closed: '', cto_signal: '', client_signal: '', onu_location: '', speed_test: '' },
                      materials: o.materials ? JSON.parse(o.materials) : { esticador: 0, conector: 0, bucha: 0, fixa_cabo: 0, fita_isole: 0, parafuso: 0 },
                      drop_metrage: o.drop_metrage || '',
                      num_initial: o.num_initial || '',
                      num_final: o.num_final || '',
                      total_used: o.total_used || ''
                    });
                  }} 
                  className="bg-blue-600 text-white text-sm flex-1"
                >
                  Gerenciar OS
                </Button>
              )}
              {user?.role === 'Administrador' && (
                <div className="flex gap-2">
                  <Button onClick={() => { 
                    setShowEdit(o); 
                    setEditData({ 
                      client_id: o.client_id.toString(), 
                      plan_id: o.plan_id.toString(), 
                      tecnico_id: o.tecnico_id, 
                      installation_date: o.installation_date, 
                      observations: o.observations || '',
                      audit_id: o.audit_id || '',
                      tecnico_value: o.tecnico_value || 0
                    }); 
                  }} className="bg-gray-100 text-gray-600 text-sm">Editar</Button>
                  <Button onClick={() => { setShowManobra(o); setManobraTecnico(o.tecnico_id); }} className="bg-gray-100 text-gray-600 text-sm">Manobra</Button>
                  <Button onClick={() => { setShowStatusManual(o); setManualStatus(o.status); }} className="bg-blue-50 text-blue-600 text-sm">Status</Button>
                  <Select 
                    options={[
                      { label: 'Pg. Pendente', value: 'Pendente' },
                      { label: 'Pg. Paga', value: 'Paga' }
                    ]} 
                    value={o.payment_status} 
                    onChange={async (e) => {
                      await axios.put(`/api/orders/${o.id}/payment-status`, { payment_status: e.target.value });
                      fetchData();
                    }}
                    className="text-xs py-1"
                  />
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* Add OS Modal */}
      <AnimatePresence>
        {showAdd && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.9 }} 
              className="bg-white rounded-2xl p-8 w-full max-w-md my-8 max-h-[90vh] overflow-y-auto"
            >
              <h3 className="text-xl font-bold mb-6">Criar Nova OS</h3>
              <form onSubmit={handleAdd} className="space-y-4">
                <div className="flex gap-4">
                  <div className="w-1/3">
                    <Input 
                      label="ID Cliente" 
                      type="text" 
                      value={formData.client_id} 
                      onChange={e => {
                        const clientId = e.target.value;
                        const client = clients.find(c => c.id.toString() === clientId);
                        setFormData({ 
                          ...formData, 
                          client_id: clientId,
                          plan_id: client?.plan_id?.toString() || formData.plan_id
                        });
                      }} 
                      required 
                    />
                  </div>
                  <div className="flex-1">
                    <Select label="Nome do Cliente" options={[
                      { label: 'Selecione um cliente', value: '' },
                      ...clients.map(c => ({ label: c.name, value: c.id.toString() }))
                    ]} value={formData.client_id} onChange={e => {
                      const clientId = e.target.value;
                      const client = clients.find(c => c.id.toString() === clientId);
                      setFormData({ 
                        ...formData, 
                        client_id: clientId,
                        plan_id: client?.plan_id?.toString() || formData.plan_id
                      });
                    }} required />
                  </div>
                </div>
                
                <Select 
                  label="Plano (Vinculado ao Cliente)" 
                  options={[
                    { label: 'Selecione um cliente primeiro', value: '' },
                    ...plans.map(p => ({ label: p.name, value: p.id.toString() }))
                  ]} 
                  value={formData.plan_id} 
                  onChange={e => setFormData({ ...formData, plan_id: e.target.value })} 
                  required 
                  disabled
                  className="bg-gray-50 cursor-not-allowed opacity-75"
                />

                <Select label="Técnico Responsável" options={[
                  { label: 'Selecione um técnico', value: '' },
                  ...tecnicos.map(t => ({ label: t.name, value: t.id }))
                ]} value={formData.tecnico_id} onChange={e => setFormData({ ...formData, tecnico_id: e.target.value })} required />

                <Input label="Data da Instalação" type="date" value={formData.installation_date} onChange={e => setFormData({ ...formData, installation_date: e.target.value })} required />
                
                <div className="flex items-end gap-2">
                  <Input 
                    label={<span className="bg-linear-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent font-bold">ID GOLD FIBRA</span>} 
                    value={formData.audit_id} 
                    onChange={e => setFormData({ ...formData, audit_id: e.target.value })} 
                    placeholder="Ex: CONTRATO-123" 
                  />
                  <Button 
                    type="button" 
                    onClick={() => {
                      const random = Math.floor(100000 + Math.random() * 900000);
                      setFormData({ ...formData, audit_id: `AUD-${random}` });
                    }}
                    className="bg-gray-100 text-gray-600 px-3 py-2 mb-0.5"
                    title="Gerar ID Aleatório"
                  >
                    Gerar
                  </Button>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-gray-700">Observações</label>
                  <textarea 
                    className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-white"
                    value={formData.observations}
                    onChange={e => setFormData({ ...formData, observations: e.target.value })}
                  />
                </div>

                <Input 
                  label="Valor do Serviço para o Técnico (R$)" 
                  type="number" 
                  step="0.01" 
                  value={formData.tecnico_value} 
                  onChange={e => setFormData({ ...formData, tecnico_value: parseFloat(e.target.value) || 0 })} 
                  required 
                />

                <div className="flex gap-4 mt-8">
                  <Button type="button" onClick={() => setShowAdd(false)} className="flex-1 bg-gray-100">Cancelar</Button>
                  <Button type="submit" className="flex-1 bg-blue-600 text-white">Criar OS</Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit OS Modal */}
      <AnimatePresence>
        {showEdit && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.9 }} 
              className="bg-white rounded-2xl p-8 w-full max-w-md my-8 max-h-[90vh] overflow-y-auto"
            >
              <h3 className="text-xl font-bold mb-6">Editar OS #{showEdit.id}</h3>
              <form onSubmit={handleEdit} className="space-y-4">
                <div className="flex gap-4">
                  <div className="w-1/3">
                    <Input 
                      label="ID Cliente" 
                      type="text" 
                      value={editData.client_id} 
                      onChange={e => {
                        const clientId = e.target.value;
                        const client = clients.find(c => c.id.toString() === clientId);
                        setEditData({ 
                          ...editData, 
                          client_id: clientId,
                          plan_id: client?.plan_id?.toString() || editData.plan_id
                        });
                      }} 
                      required 
                    />
                  </div>
                  <div className="flex-1">
                    <Select label="Nome do Cliente" options={[
                      { label: 'Selecione um cliente', value: '' },
                      ...clients.map(c => ({ label: c.name, value: c.id.toString() }))
                    ]} value={editData.client_id} onChange={e => {
                      const clientId = e.target.value;
                      const client = clients.find(c => c.id.toString() === clientId);
                      setEditData({ 
                        ...editData, 
                        client_id: clientId,
                        plan_id: client?.plan_id?.toString() || editData.plan_id
                      });
                    }} required />
                  </div>
                </div>
                
                <Select 
                  label="Plano (Vinculado ao Cliente)" 
                  options={[
                    { label: 'Selecione um plano', value: '' },
                    ...plans.map(p => ({ label: p.name, value: p.id.toString() }))
                  ]} 
                  value={editData.plan_id} 
                  onChange={e => setEditData({ ...editData, plan_id: e.target.value })} 
                  required 
                  disabled
                  className="bg-gray-50 cursor-not-allowed opacity-75"
                />

                <Select label="Técnico Responsável" options={[
                  { label: 'Selecione um técnico', value: '' },
                  ...tecnicos.map(t => ({ label: t.name, value: t.id }))
                ]} value={editData.tecnico_id} onChange={e => setEditData({ ...editData, tecnico_id: e.target.value })} required />

                <Input label="Data da Instalação" type="date" value={editData.installation_date} onChange={e => setEditData({ ...editData, installation_date: e.target.value })} required />
                
                <div className="flex items-end gap-2">
                  <Input 
                    label={<span className="bg-linear-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent font-bold">ID GOLD FIBRA</span>} 
                    value={editData.audit_id} 
                    onChange={e => setEditData({ ...editData, audit_id: e.target.value })} 
                    placeholder="Ex: CONTRATO-123" 
                  />
                  <Button 
                    type="button" 
                    onClick={() => {
                      const random = Math.floor(100000 + Math.random() * 900000);
                      setEditData({ ...editData, audit_id: `AUD-${random}` });
                    }}
                    className="bg-gray-100 text-gray-600 px-3 py-2 mb-0.5"
                    title="Gerar ID Aleatório"
                  >
                    Gerar
                  </Button>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-gray-700">Observações</label>
                  <textarea 
                    className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-white"
                    value={editData.observations}
                    onChange={e => setEditData({ ...editData, observations: e.target.value })}
                  />
                </div>

                <Input 
                  label="Valor do Serviço para o Técnico (R$)" 
                  type="number" 
                  step="0.01" 
                  value={editData.tecnico_value} 
                  onChange={e => setEditData({ ...editData, tecnico_value: parseFloat(e.target.value) || 0 })} 
                  required 
                />

                <div className="flex gap-4 mt-8">
                  <Button type="button" onClick={() => setShowEdit(null)} className="flex-1 bg-gray-100">Cancelar</Button>
                  <Button type="submit" className="flex-1 bg-blue-600 text-white">Salvar Alterações</Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Manobra Modal */}
      <AnimatePresence>
        {showManobra && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.9 }} 
              className="bg-white rounded-2xl p-8 w-full max-w-md my-8 max-h-[90vh] overflow-y-auto"
            >
              <h3 className="text-xl font-bold mb-6">Manobra de Técnico - OS #{showManobra.id}</h3>
              <form onSubmit={handleManobra} className="space-y-4">
                <Select label="Novo Técnico" options={[
                  { label: 'Selecione um técnico', value: '' },
                  ...tecnicos.map(t => ({ label: t.name, value: t.id }))
                ]} value={manobraTecnico} onChange={e => setManobraTecnico(e.target.value)} required />
                <div className="flex gap-4 mt-8">
                  <Button type="button" onClick={() => setShowManobra(null)} className="flex-1 bg-gray-100">Cancelar</Button>
                  <Button type="submit" className="flex-1 bg-blue-600 text-white">Confirmar Manobra</Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Status Manual Modal */}
      <AnimatePresence>
        {showStatusManual && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.9 }} 
              className="bg-white rounded-2xl p-8 w-full max-w-md my-8 max-h-[90vh] overflow-y-auto"
            >
              <h3 className="text-xl font-bold mb-6">Alterar Status Manualmente - OS #{showStatusManual.id}</h3>
              <form onSubmit={handleManualStatus} className="space-y-4">
                <Select label="Status" options={[
                  { label: 'Pendente', value: 'Pendente' },
                  { label: 'Em deslocamento', value: 'Em deslocamento' },
                  { label: 'Em execução', value: 'Em execução' },
                  { label: 'Finalizado', value: 'Finalizado' },
                  { label: 'Cancelado', value: 'Cancelado' }
                ]} value={manualStatus} onChange={e => setManualStatus(e.target.value as any)} required />
                <p className="text-xs text-amber-600 font-medium">Nota: Alterar para 'Finalizado' ou 'Cancelado' atualizará automaticamente o status do cliente.</p>
                <div className="flex gap-4 mt-8">
                  <Button type="button" onClick={() => setShowStatusManual(null)} className="flex-1 bg-gray-100">Cancelar</Button>
                  <Button type="submit" className="flex-1 bg-blue-600 text-white">Atualizar Status</Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Details Modal */}
      <AnimatePresence>
        {showDetails && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.9 }} 
              className="bg-white rounded-2xl p-8 w-full max-w-2xl my-8 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">Detalhes da Ordem de Serviço #{showDetails.id}</h3>
                <button onClick={() => setShowDetails(null)}><X className="w-6 h-6" /></button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-bold text-blue-600 border-b pb-1">Dados do Cliente</h4>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold">ID do Cliente</p>
                    <p className="font-mono font-bold text-blue-600">#{showDetails.client_id}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold">Nome</p>
                    <p className="font-medium">{showDetails.client_name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold">CPF</p>
                    <p className="font-medium">{showDetails.client_cpf}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold">WhatsApp</p>
                    <p className="font-medium flex items-center gap-2">
                      {showDetails.client_whatsapp}
                      <a href={`https://wa.me/55${showDetails.client_whatsapp?.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="text-green-600 hover:text-green-700">
                        <Phone className="w-4 h-4" />
                      </a>
                    </p>
                  </div>
                  <div className="bg-blue-50/50 p-3 rounded-xl border border-blue-100">
                    <p className="text-xs text-gray-500 uppercase font-bold mb-1">Endereço de Instalação</p>
                    <p className="font-medium text-gray-900 leading-tight mb-2">{showDetails.client_address}</p>
                    <a 
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(showDetails.client_address)}`} 
                      target="_blank" 
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors shadow-sm"
                    >
                      <MapPin className="w-4 h-4" /> Abrir GPS / Seguir Rota
                    </a>
                  </div>
                  {showDetails.audit_id && (
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-bold">ID GOLD FIBRA</p>
                      <p className="font-bold bg-linear-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">{showDetails.audit_id}</p>
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <h4 className="font-bold text-blue-600 border-b pb-1">Serviço e Plano</h4>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold">Plano Contratado</p>
                    <p className="font-medium">{showDetails.plan_name} - {showDetails.plan_speed}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold">Técnico Responsável</p>
                    <p className="font-medium flex items-center gap-2">
                      {showDetails.tecnico_name}
                      {showDetails.tecnico_phone && (
                        <a href={`https://wa.me/55${showDetails.tecnico_phone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="text-green-600 hover:text-green-700">
                          <Phone className="w-4 h-4" />
                        </a>
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold">Data Agendada</p>
                    <p className="font-medium">{format(new Date(showDetails.installation_date), 'dd/MM/yyyy')}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold">Período de Atendimento</p>
                    <p className="font-medium">{showDetails.service_period || 'Manhã'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold">Status Atual</p>
                    <Badge variant={
                      showDetails.status === 'Finalizado' ? 'success' : 
                      showDetails.status === 'Cancelado' ? 'danger' : 
                      showDetails.status === 'Pendente' ? 'warning' : 'info'
                    }>
                      {showDetails.status}
                    </Badge>
                  </div>
                </div>
              </div>

              {(showDetails.arrival_time || showDetails.tech_observations) && (
                <div className="mt-6 pt-6 border-t grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="font-bold text-blue-600 border-b pb-1">Execução Técnica</h4>
                    {showDetails.arrival_time && (
                      <div>
                        <p className="text-xs text-gray-500 uppercase font-bold">Chegada ao Cliente</p>
                        <p className="font-medium">{format(new Date(showDetails.arrival_time), 'dd/MM/yyyy HH:mm')}</p>
                      </div>
                    )}
                    {showDetails.departure_time && (
                      <div>
                        <p className="text-xs text-gray-500 uppercase font-bold">Saída do Cliente</p>
                        <p className="font-medium">{format(new Date(showDetails.departure_time), 'dd/MM/yyyy HH:mm')}</p>
                      </div>
                    )}
                    {showDetails.arrival_location && (
                      <div>
                        <p className="text-xs text-gray-500 uppercase font-bold">Localização de Chegada</p>
                        {(() => {
                          try {
                            const loc = JSON.parse(showDetails.arrival_location);
                            return (
                              <a 
                                href={`https://www.google.com/maps?q=${loc.lat},${loc.lng}`} 
                                target="_blank" 
                                rel="noreferrer"
                                className="text-blue-600 hover:underline flex items-center gap-1 text-sm font-medium"
                              >
                                <MapPin className="w-3 h-3" /> Ver no Google Maps
                              </a>
                            );
                          } catch (e) { return <p className="text-sm text-gray-400">Localização inválida</p>; }
                        })()}
                      </div>
                    )}
                  </div>
                  <div className="space-y-4">
                    <h4 className="font-bold text-blue-600 border-b pb-1">Relatório do Técnico</h4>
                    <div className="p-4 bg-blue-50 rounded-xl text-sm text-gray-700 italic">
                      {showDetails.tech_observations || 'Nenhuma observação técnica registrada.'}
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-6 pt-6 border-t">
                <p className="text-xs text-gray-500 uppercase font-bold mb-1">Observações da Venda</p>
                <div className="p-4 bg-gray-50 rounded-xl text-sm text-gray-700 italic">
                  {showDetails.observations || 'Nenhuma observação informada.'}
                </div>
              </div>

              <div className="flex gap-4 mt-8">
                <Button onClick={() => generateOSPDF(showDetails)} className="flex-1 bg-blue-50 text-blue-600 flex items-center justify-center gap-2">
                  <Download className="w-4 h-4" /> Baixar PDF da OS
                </Button>
                <Button onClick={() => setShowDetails(null)} className="flex-1 bg-gray-100">Fechar</Button>
                {user?.role === 'Técnico' && showDetails.status === 'Pendente' && (
                  <Button onClick={() => { handleStatusUpdate(showDetails.id, 'Em deslocamento'); setShowDetails(null); }} className="flex-1 bg-blue-600 text-white">Iniciar Rota</Button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Manage OS Modal (Technical Module) */}
      <AnimatePresence>
        {showManage && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.9 }} 
              className="bg-white rounded-2xl p-8 w-full max-w-4xl my-8 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">Gerenciar OS #{showManage.id}</h3>
                <Button onClick={() => setShowManage(null)} className="bg-gray-100 p-2 rounded-full">
                  <X className="w-5 h-5" />
                </Button>
              </div>

              {/* Client Info Summary for Technician */}
              <div className="mb-6 p-4 bg-gray-50 rounded-xl border border-gray-200 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div>
                    <h4 className="text-xs font-bold text-gray-500 uppercase mb-1">Dados do Cliente</h4>
                    <p className="font-bold text-gray-800">{showManage.client_name}</p>
                    <p className="text-sm text-gray-600 flex items-center gap-2">
                      <Phone className="w-3 h-3" /> {showManage.client_whatsapp}
                      <a href={`https://wa.me/55${showManage.client_whatsapp?.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="text-green-600 hover:text-green-700">
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </p>
                  </div>
                  <div className="pt-2 border-t border-gray-200">
                    <h4 className="text-xs font-bold text-gray-500 uppercase mb-1">Plano Contratado</h4>
                    <p className="text-sm font-bold text-blue-600">{showManage.plan_name} - {showManage.plan_speed}</p>
                  </div>
                </div>
                <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
                  <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">Endereço de Instalação</h4>
                  <p className="text-sm text-gray-800 leading-tight font-medium mb-3">{showManage.client_address}</p>
                  <a 
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(showManage.client_address)}`} 
                    target="_blank" 
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-blue-700 transition-colors shadow-md"
                  >
                    <MapPin className="w-3 h-3" /> Abrir GPS / Seguir Rota
                  </a>
                </div>
              </div>

              {/* Tab Navigation */}
              <div className="flex border-b mb-6">
                <button 
                  onClick={() => setActiveManageTab('status')}
                  className={`px-6 py-3 font-bold text-sm transition-all border-b-2 ${activeManageTab === 'status' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                >
                  1. Status e Relatório
                </button>
                <button 
                  onClick={() => setActiveManageTab('photos')}
                  className={`px-6 py-3 font-bold text-sm transition-all border-b-2 ${activeManageTab === 'photos' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                >
                  2. Fotos
                </button>
                <button 
                  onClick={() => setActiveManageTab('materials')}
                  className={`px-6 py-3 font-bold text-sm transition-all border-b-2 ${activeManageTab === 'materials' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                >
                  3. Materiais
                </button>
              </div>
              
              <div className="space-y-6">
                {activeManageTab === 'status' && (
                  <div className="space-y-6">
                    {/* Status Section */}
                    <Card className="border-blue-100 bg-blue-50/30">
                      <h4 className="font-bold text-blue-700 mb-4 flex items-center gap-2">
                        <LayoutDashboard className="w-4 h-4" /> Atualizar Status da Ordem
                      </h4>
                      <div className="flex flex-col md:flex-row gap-4 items-end">
                        <div className="flex-1">
                          <Select 
                            label="Status Atual" 
                            options={[
                              { label: 'Pendente', value: 'Pendente' },
                              { label: 'Em deslocamento', value: 'Em deslocamento' },
                              { label: 'Em execução', value: 'Em execução' },
                              { label: 'Finalizado', value: 'Finalizado' },
                              { label: 'Cancelado', value: 'Cancelado' }
                            ]} 
                            value={manageData.status} 
                            onChange={e => setManageData({ ...manageData, status: e.target.value })} 
                          />
                        </div>
                        <Button 
                          onClick={handleManage}
                          className="bg-blue-600 text-white px-6 h-[42px]"
                        >
                          Atualizar Status
                        </Button>
                      </div>
                      {manageData.status === 'Finalizado' && (
                        <p className="text-[10px] text-amber-600 font-bold mt-2 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> Atenção: Para finalizar, as fotos e materiais devem estar preenchidos nas outras abas.
                        </p>
                      )}
                    </Card>

                    {/* Tech Observations Section */}
                    <Card className="border-gray-200">
                      <div className="flex justify-between items-center border-b pb-4 mb-4">
                        <h4 className="font-bold text-gray-700 flex items-center gap-2">
                          <ClipboardList className="w-4 h-4 text-blue-600" /> Observações do Técnico
                        </h4>
                        <Button 
                          onClick={handleManage}
                          className="bg-gray-800 text-white text-xs py-2 px-4"
                        >
                          Salvar Relatório
                        </Button>
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-sm font-medium text-gray-700">Relatório de Execução</label>
                        <textarea 
                          className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-white min-h-[150px]"
                          placeholder="Descreva o que foi feito, problemas encontrados ou detalhes da instalação..."
                          value={manageData.tech_observations}
                          onChange={e => setManageData({ ...manageData, tech_observations: e.target.value })}
                        />
                      </div>
                    </Card>
                  </div>
                )}

                {activeManageTab === 'photos' && (
                  <Card className="border-gray-200">
                    <div className="flex justify-between items-center border-b pb-4 mb-4">
                      <h4 className="font-bold text-gray-700 flex items-center gap-2">
                        <Camera className="w-4 h-4 text-blue-600" /> Registros Fotográficos
                      </h4>
                      <Button 
                        onClick={handleManage}
                        className="bg-gray-800 text-white text-xs py-2 px-4"
                      >
                        Salvar Fotos
                      </Button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {[
                        { key: 'cto', label: 'Foto na CTO (Aberta)' },
                        { key: 'cto_closed', label: 'Foto da CTO Fechada' },
                        { key: 'cto_signal', label: 'Sinal na CTO' },
                        { key: 'client_signal', label: 'Sinal na Casa do Cliente' },
                        { key: 'speed_test', label: 'Sinal de Velocidade de Internet' },
                        { key: 'onu_location', label: 'Local onde ficou instalado o Modem' }
                      ].map(item => (
                        <div key={item.key} className="space-y-2">
                          <label className="text-xs font-bold text-gray-500 uppercase">{item.label}</label>
                          <div className="relative h-32 bg-gray-50 border-2 border-dashed rounded-xl flex items-center justify-center overflow-hidden">
                            {(manageData.photos as any)[item.key] ? (
                              <img src={(manageData.photos as any)[item.key]} className="w-full h-full object-cover" />
                            ) : (
                              <div className="flex flex-col items-center text-gray-400">
                                <Camera className="w-6 h-6" />
                                <span className="text-[10px]">Clique para tirar foto</span>
                              </div>
                            )}
                            <input type="file" accept="image/*" capture="environment" onChange={(e) => handlePhoto(item.key, e)} className="absolute inset-0 opacity-0 cursor-pointer" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                )}

                {activeManageTab === 'materials' && (
                  <Card className="border-gray-200">
                    <div className="flex justify-between items-center border-b pb-4 mb-4">
                      <h4 className="font-bold text-gray-700 flex items-center gap-2">
                        <Package className="w-4 h-4 text-blue-600" /> Baixa de Materiais Utilizados
                      </h4>
                      <Button 
                        onClick={handleManage}
                        className="bg-gray-800 text-white text-xs py-2 px-4"
                      >
                        Salvar Materiais
                      </Button>
                    </div>
                    <div className="space-y-6">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <Input label="Lote DROP" value={manageData.drop_metrage} onChange={e => setManageData({ ...manageData, drop_metrage: e.target.value })} />
                        <Input label="Número Inicial" value={manageData.num_initial} onChange={e => setManageData({ ...manageData, num_initial: e.target.value })} />
                        <Input label="Número Final" value={manageData.num_final} onChange={e => {
                          const val = e.target.value;
                          const total = (parseInt(val) || 0) - (parseInt(manageData.num_initial) || 0);
                          setManageData({ ...manageData, num_final: val, total_used: total.toString() });
                        }} />
                        <Input label="Total Utilizado" value={manageData.total_used} readOnly className="bg-gray-50" />
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <Input label="Esticador (qtd)" type="number" value={manageData.materials.esticador} onChange={e => setManageData({ ...manageData, materials: { ...manageData.materials, esticador: parseInt(e.target.value) } })} />
                        <Input label="Conector (qtd)" type="number" value={manageData.materials.conector} onChange={e => setManageData({ ...manageData, materials: { ...manageData.materials, conector: parseInt(e.target.value) } })} />
                        <Input label="Bucha (qtd)" type="number" value={manageData.materials.bucha} onChange={e => setManageData({ ...manageData, materials: { ...manageData.materials, bucha: parseInt(e.target.value) } })} />
                        <Input label="Fixa Cabo (qtd)" type="number" value={manageData.materials.fixa_cabo} onChange={e => setManageData({ ...manageData, materials: { ...manageData.materials, fixa_cabo: parseInt(e.target.value) } })} />
                        <Input label="Fita Isolante (qtd)" type="number" value={manageData.materials.fita_isole} onChange={e => setManageData({ ...manageData, materials: { ...manageData.materials, fita_isole: parseInt(e.target.value) } })} />
                        <Input label="Parafuso (qtd)" type="number" value={manageData.materials.parafuso} onChange={e => setManageData({ ...manageData, materials: { ...manageData.materials, parafuso: parseInt(e.target.value) } })} />
                      </div>
                    </div>
                  </Card>
                )}

                <div className="flex gap-4 pt-4">
                  <Button type="button" onClick={() => setShowManage(null)} className="flex-1 bg-gray-100">Fechar Janela</Button>
                  {manageData.status === 'Finalizado' && (
                    <Button onClick={handleManage} className="flex-1 bg-green-600 text-white py-4 text-lg shadow-lg shadow-green-200">Finalizar Ordem de Serviço</Button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {showEditFinance && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.9 }} 
              className="bg-white rounded-2xl p-8 w-full max-w-md"
            >
              <h3 className="text-xl font-bold mb-6">Editar Financeiro - OS #{showEditFinance.id}</h3>
              <form onSubmit={handleEditFinance} className="space-y-4">
                <Input 
                  label="Valor do Serviço (R$)" 
                  type="number" 
                  step="0.01"
                  value={financeData.tecnico_value} 
                  onChange={e => setFinanceData({ ...financeData, tecnico_value: parseFloat(e.target.value) })} 
                  required 
                />
                <div className="space-y-1">
                  <label className="text-sm font-bold text-gray-700">Status do Pagamento</label>
                  <select 
                    className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    value={financeData.payment_status_tecnico}
                    onChange={e => setFinanceData({ ...financeData, payment_status_tecnico: e.target.value as any })}
                    required
                  >
                    <option value="Pendente">Pendente</option>
                    <option value="Pago">Pago</option>
                  </select>
                </div>

                <div className="flex gap-4 mt-6">
                  <Button type="submit" className="flex-1 bg-purple-600 text-white py-3">Salvar</Button>
                  <Button type="button" onClick={() => setShowEditFinance(null)} className="flex-1 bg-gray-100 text-gray-600 py-3">Cancelar</Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const PlansPage = () => {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [formData, setFormData] = useState({ name: '', speed: '', price: 0, benefits: '' });

  const fetchPlans = () => axios.get('/api/plans').then(res => setPlans(res.data));
  useEffect(() => { fetchPlans(); }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await axios.post('/api/plans', formData);
    setShowAdd(false);
    setFormData({ name: '', speed: '', price: 0, benefits: '' });
    fetchPlans();
  };

  const handleDelete = async (id: number) => {
    if (confirm('Deseja realmente excluir este plano?')) {
      await axios.delete(`/api/plans/${id}`);
      fetchPlans();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Gestão de Planos</h2>
        <Button onClick={() => setShowAdd(true)} className="bg-blue-600 text-white flex items-center gap-2">
          <Plus className="w-4 h-4" /> Novo Plano
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.map(p => (
          <Card key={p.id} className="relative group">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
                <Wifi className="w-6 h-6" />
              </div>
              <button onClick={() => handleDelete(p.id)} className="text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-all">
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <h3 className="text-xl font-bold text-gray-900">{p.name}</h3>
            <p className="text-blue-600 font-bold text-2xl mt-1">{p.speed}</p>
            <p className="text-gray-500 font-medium mt-1">R$ {p.price.toFixed(2)}/mês</p>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-sm text-gray-600">{p.benefits}</p>
            </div>
          </Card>
        ))}
      </div>

      <AnimatePresence>
        {showAdd && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.9 }} 
              className="bg-white rounded-2xl p-8 w-full max-w-md max-h-[90vh] overflow-y-auto"
            >
              <h3 className="text-xl font-bold mb-6">Cadastrar Novo Plano</h3>
              <form onSubmit={handleAdd} className="space-y-4">
                <Input label="Nome do Plano" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                <Input label="Velocidade (ex: 500 Mega)" value={formData.speed} onChange={e => setFormData({ ...formData, speed: e.target.value })} required />
                <Input label="Valor Mensal" type="number" step="0.01" value={formData.price} onChange={e => setFormData({ ...formData, price: parseFloat(e.target.value) })} required />
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-gray-700">Benefícios (separados por vírgula)</label>
                  <textarea 
                    className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-white"
                    value={formData.benefits}
                    onChange={e => setFormData({ ...formData, benefits: e.target.value })}
                  />
                </div>
                <div className="flex gap-4 mt-8">
                  <Button type="button" onClick={() => setShowAdd(false)} className="flex-1 bg-gray-100">Cancelar</Button>
                  <Button type="submit" className="flex-1 bg-blue-600 text-white">Cadastrar Plano</Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const ReportsPage = () => {
  const { user } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [filterUser, setFilterUser] = useState('');
  const [filterMonth, setFilterMonth] = useState(format(new Date(), 'yyyy-MM'));

  useEffect(() => {
    axios.get('/api/clients').then(res => setClients(res.data));
    axios.get('/api/orders').then(res => setOrders(res.data));
    axios.get('/api/users').then(res => setUsers(res.data));
  }, []);

  const filteredClients = clients.filter(c => {
    const date = c.created_at.substring(0, 7);
    const matchesMonth = date === filterMonth;
    const matchesUser = filterUser ? c.vendedor_id === filterUser : true;
    return matchesMonth && matchesUser;
  });

  const filteredOrders = orders.filter(o => {
    const date = o.installation_date.substring(0, 7);
    const matchesMonth = date === filterMonth;
    const matchesUser = filterUser ? o.tecnico_id === filterUser : true;
    return matchesMonth && matchesUser;
  });

  const totalSales = filteredClients.reduce((acc, c) => acc + (c.vendedor_value || 0), 0);
  const totalTech = filteredOrders.reduce((acc, o) => acc + (o.tecnico_value || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-2xl font-bold">Relatório de Comissões</h2>
        <div className="flex flex-wrap gap-4 w-full md:w-auto">
          <div className="flex-1 min-w-[200px]">
            <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Filtrar por Usuário</label>
            <select 
              className="w-full p-2 border rounded-lg bg-white text-sm"
              value={filterUser}
              onChange={e => setFilterUser(e.target.value)}
            >
              <option value="">Todos os Usuários</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
              ))}
            </select>
          </div>
          <div className="flex-1 min-w-[150px]">
            <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Mês de Referência</label>
            <input 
              type="month" 
              className="w-full p-2 border rounded-lg bg-white text-sm"
              value={filterMonth}
              onChange={e => setFilterMonth(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-linear-to-br from-blue-50 to-white border-blue-100">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-600 text-white rounded-lg">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-gray-900">Comissões de Vendas</h3>
          </div>
          <p className="text-3xl font-bold text-blue-600">R$ {totalSales.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
          <p className="text-xs text-gray-500 mt-1">{filteredClients.length} vendas no período</p>
        </Card>

        <Card className="bg-linear-to-br from-green-50 to-white border-green-100">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-green-600 text-white rounded-lg">
              <ClipboardList className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-gray-900">Comissões Técnicas</h3>
          </div>
          <p className="text-3xl font-bold text-green-600">R$ {totalTech.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
          <p className="text-xs text-gray-500 mt-1">{filteredOrders.length} ordens finalizadas no período</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-8">
        <Card>
          <h3 className="font-bold mb-4 flex items-center gap-2"><DollarSign className="text-blue-600" /> Detalhamento de Vendas</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 font-bold text-gray-600">Data</th>
                  <th className="px-4 py-3 font-bold text-gray-600">Cliente</th>
                  <th className="px-4 py-3 font-bold text-gray-600">Vendedor</th>
                  <th className="px-4 py-3 font-bold text-gray-600 text-right">Valor</th>
                  <th className="px-4 py-3 font-bold text-gray-600">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredClients.map(c => (
                  <tr key={c.id}>
                    <td className="px-4 py-3">{format(new Date(c.created_at), 'dd/MM/yy')}</td>
                    <td className="px-4 py-3 font-medium">{c.name}</td>
                    <td className="px-4 py-3">{c.vendedor_name}</td>
                    <td className="px-4 py-3 text-right font-bold">R$ {c.vendedor_value?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                    <td className="px-4 py-3">
                      <Badge variant={c.payment_status_vendedor === 'Pago' ? 'success' : 'warning'}>
                        {c.payment_status_vendedor}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <h3 className="font-bold mb-4 flex items-center gap-2"><DollarSign className="text-green-600" /> Detalhamento Técnico</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 font-bold text-gray-600">Data</th>
                  <th className="px-4 py-3 font-bold text-gray-600">Cliente</th>
                  <th className="px-4 py-3 font-bold text-gray-600">Técnico</th>
                  <th className="px-4 py-3 font-bold text-gray-600">Lote DROP</th>
                  <th className="px-4 py-3 font-bold text-gray-600 text-right">Valor</th>
                  <th className="px-4 py-3 font-bold text-gray-600">Status</th>
                  {user?.role === 'Administrador' && <th className="px-4 py-3 font-bold text-gray-600">Ações</th>}
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredOrders.map(o => (
                  <tr key={o.id}>
                    <td className="px-4 py-3">{format(new Date(o.installation_date), 'dd/MM/yy')}</td>
                    <td className="px-4 py-3 font-medium">{o.client_name}</td>
                    <td className="px-4 py-3">{o.tecnico_name}</td>
                    <td className="px-4 py-3 font-mono text-xs">{o.drop_metrage || '-'}</td>
                    <td className="px-4 py-3 text-right font-bold">R$ {o.tecnico_value?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                    <td className="px-4 py-3">
                      <Badge variant={o.payment_status_tecnico === 'Pago' ? 'success' : 'warning'}>
                        {o.payment_status_tecnico}
                      </Badge>
                    </td>
                    {user?.role === 'Administrador' && (
                      <td className="px-4 py-3">
                        <Button 
                          onClick={async () => {
                            const newStatus = o.payment_status_tecnico === 'Pago' ? 'Pendente' : 'Pago';
                            await axios.put(`/api/orders/${o.id}/finance`, { tecnico_value: o.tecnico_value, payment_status_tecnico: newStatus });
                            axios.get('/api/orders').then(res => setOrders(res.data));
                          }}
                          className="text-[10px] py-1 px-2 bg-gray-100 text-gray-600"
                        >
                          Alterar Pg.
                        </Button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};

const ProfilePage = () => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({ email: user?.email || '', phone: user?.phone || '', photo: user?.photo || '' });
  const [earnings, setEarnings] = useState({ pending: 0, paid: 0 });

  const fetchEarnings = async () => {
    try {
      if (user?.role === 'Vendedor') {
        const res = await axios.get('/api/clients');
        const clients: Client[] = res.data;
        const pending = clients.filter(c => c.payment_status_vendedor === 'Pendente').reduce((acc, c) => acc + (c.vendedor_value || 0), 0);
        const paid = clients.filter(c => c.payment_status_vendedor === 'Pago').reduce((acc, c) => acc + (c.vendedor_value || 0), 0);
        setEarnings({ pending, paid });
      } else if (user?.role === 'Técnico') {
        const res = await axios.get('/api/orders');
        const orders: Order[] = res.data;
        const pending = orders.filter(o => o.payment_status_tecnico === 'Pendente' && o.status === 'Finalizado').reduce((acc, o) => acc + (o.tecnico_value || 0), 0);
        const paid = orders.filter(o => o.payment_status_tecnico === 'Pago').reduce((acc, o) => acc + (o.tecnico_value || 0), 0);
        setEarnings({ pending, paid });
      }
    } catch (error) {
      console.error("Erro ao carregar ganhos:", error);
    }
  };

  useEffect(() => {
    fetchEarnings();
  }, [user]);

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setFormData({ ...formData, photo: reader.result as string });
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    await axios.put('/api/me', formData);
    alert('Perfil atualizado com sucesso!');
    window.location.reload();
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <Card className="text-center">
        <div className="relative w-32 h-32 mx-auto mb-4">
          <div className="w-full h-full rounded-full bg-gray-100 overflow-hidden border-4 border-white shadow-lg">
            {formData.photo ? <img src={formData.photo} className="w-full h-full object-cover" /> : <UserCircle className="w-full h-full text-gray-300" />}
          </div>
          <label className="absolute bottom-0 right-0 p-2 bg-blue-600 rounded-full text-white cursor-pointer shadow-lg">
            <Camera className="w-4 h-4" />
            <input type="file" className="hidden" onChange={handlePhoto} />
          </label>
        </div>
        <h2 className="text-2xl font-bold">{user?.name}</h2>
        <Badge variant="info">{user?.role}</Badge>
        <p className="text-blue-600 font-mono font-bold mt-2">{user?.id}</p>
      </Card>

      {(user?.role === 'Vendedor' || user?.role === 'Técnico') && (
        <div className="space-y-4">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <DollarSign className="text-blue-600 w-5 h-5" /> Resumo Financeiro
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card className="bg-linear-to-br from-amber-50 to-white border-amber-100 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-amber-600 text-white rounded-lg">
                  <Clock className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-gray-700">Valor a Receber</h4>
              </div>
              <p className="text-3xl font-bold text-amber-600">R$ {earnings.pending.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
              <p className="text-[10px] text-gray-500 mt-1">Serviços finalizados aguardando pagamento do admin</p>
            </Card>
            <Card className="bg-linear-to-br from-green-50 to-white border-green-100 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-green-600 text-white rounded-lg">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-gray-700">Valor Pago</h4>
              </div>
              <p className="text-3xl font-bold text-green-600">R$ {earnings.paid.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
              <p className="text-[10px] text-gray-500 mt-1">Total de comissões já recebidas e confirmadas</p>
            </Card>
          </div>
        </div>
      )}

      <Card className="space-y-4">
        <h3 className="font-bold text-lg mb-4">Informações de Contato</h3>
        <Input label="E-mail" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
        <Input label="Telefone / WhatsApp" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
        <Button onClick={handleSave} className="w-full bg-blue-600 text-white mt-4">Salvar Alterações</Button>
      </Card>

      {user?.role === 'Vendedor' && (
        <Card className="space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg">Status das Minhas Vendas</h3>
            <Link to="/" className="text-blue-600 text-sm hover:underline">Ver no Painel</Link>
          </div>
          <p className="text-sm text-gray-500">
            Você pode acompanhar o status de instalação e pagamento de suas vendas diretamente no seu <Link to="/" className="text-blue-600 font-bold">Painel de Controle</Link>.
          </p>
        </Card>
      )}

      {user?.role === 'Técnico' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link to="/tech/materials">
            <Card className="hover:border-blue-200 transition-all flex items-center gap-4 p-6">
              <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
                <Package className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold">Baixar Material</h4>
                <p className="text-xs text-gray-500">Gerenciar estoque da OS</p>
              </div>
            </Card>
          </Link>
          <Link to="/tech/photos">
            <Card className="hover:border-blue-200 transition-all flex items-center gap-4 p-6">
              <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
                <Camera className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold">Fotos Exigidas</h4>
                <p className="text-xs text-gray-500">Registrar instalação</p>
              </div>
            </Card>
          </Link>
        </div>
      )}

      {user?.role === 'Técnico' && (
        <Card className="space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg">Minhas Ordens Pendentes</h3>
            <Link to="/orders" className="text-blue-600 text-sm hover:underline">Ver todas</Link>
          </div>
          <div className="space-y-3">
            {/* We can fetch a few recent orders here or just link to the orders page */}
            <p className="text-sm text-gray-500">
              Você pode visualizar e gerenciar suas ordens de serviço atribuídas na página de <Link to="/orders" className="text-blue-600 font-bold">Ordens de Serviço</Link>.
            </p>
          </div>
        </Card>
      )}
    </div>
  );
};

const TechMaterialsPage = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [materials, setMaterials] = useState({ esticador: 0, conector: 0, bucha: 0, fixa_cabo: 0, fita_isole: 0, parafuso: 0 });
  const [drop, setDrop] = useState({ metrage: '', initial: '', final: '', total: '' });

  const fetchOrders = () => axios.get('/api/orders').then(res => setOrders(res.data.filter((o: Order) => o.status !== 'Finalizado' && o.status !== 'Cancelado')));
  useEffect(() => { fetchOrders(); }, []);

  const handleSave = async () => {
    if (!selectedOrder) return;
    await axios.put(`/api/orders/${selectedOrder.id}/manage`, {
      status: selectedOrder.status,
      materials: JSON.stringify(materials),
      drop_metrage: drop.metrage,
      num_initial: drop.initial,
      num_final: drop.final,
      total_used: drop.total,
      photos: selectedOrder.photos
    });
    alert('Materiais atualizados com sucesso!');
    fetchOrders();
    setSelectedOrder(null);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-900">Baixar Material</h2>
        <p className="text-gray-500">Selecione uma ordem para dar baixa nos materiais utilizados.</p>
      </div>

      {!selectedOrder ? (
        <div className="grid grid-cols-1 gap-4">
          {orders.map(o => (
            <Card key={o.id} onClick={() => {
              setSelectedOrder(o);
              setMaterials(o.materials ? JSON.parse(o.materials) : { esticador: 0, conector: 0, bucha: 0, fixa_cabo: 0, fita_isole: 0, parafuso: 0 });
              setDrop({ metrage: o.drop_metrage || '', initial: o.num_initial || '', final: o.num_final || '', total: o.total_used || '' });
            }} className="hover:border-blue-200 transition-all cursor-pointer">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-bold text-lg">#{o.id} - {o.client_name}</p>
                  <p className="text-sm text-gray-500">{o.client_address}</p>
                </div>
                <ChevronRight className="text-gray-400" />
              </div>
            </Card>
          ))}
          {orders.length === 0 && <p className="text-center py-12 text-gray-500">Nenhuma ordem pendente encontrada.</p>}
        </div>
      ) : (
        <Card className="space-y-6">
          <div className="flex items-center justify-between border-b pb-4">
            <h3 className="font-bold text-lg">Gerenciando Materiais - OS #{selectedOrder.id}</h3>
            <button onClick={() => setSelectedOrder(null)} className="text-gray-400 hover:text-gray-600"><X /></button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h4 className="font-bold text-blue-600 flex items-center gap-2"><Wifi className="w-4 h-4" /> Metragem DROP</h4>
              <div className="grid grid-cols-2 gap-4">
                <Input label="Num. Inicial" value={drop.initial} onChange={e => setDrop({ ...drop, initial: e.target.value })} />
                <Input label="Num. Final" value={drop.final} onChange={e => setDrop({ ...drop, final: e.target.value })} />
                <Input label="Total Utilizado" value={drop.total} onChange={e => setDrop({ ...drop, total: e.target.value })} />
                <Input label="Metragem Cabo" value={drop.metrage} onChange={e => setDrop({ ...drop, metrage: e.target.value })} />
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-bold text-blue-600 flex items-center gap-2"><Package className="w-4 h-4" /> Outros Materiais</h4>
              <div className="grid grid-cols-2 gap-4">
                {Object.keys(materials).map((key) => (
                  <div key={key} className="flex flex-col gap-1">
                    <label className="text-xs font-bold text-gray-500 uppercase">{key.replace('_', ' ')}</label>
                    <input 
                      type="number" 
                      className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-white"
                      value={(materials as any)[key]}
                      onChange={e => setMaterials({ ...materials, [key]: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-6 border-t flex gap-4">
            <Button onClick={() => setSelectedOrder(null)} className="flex-1 bg-gray-100">Cancelar</Button>
            <Button onClick={handleSave} className="flex-1 bg-blue-600 text-white">Salvar Materiais</Button>
          </div>
        </Card>
      )}
    </div>
  );
};

const TechPhotosPage = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [photos, setPhotos] = useState({ cto: '', cto_closed: '', cto_signal: '', client_signal: '', onu_location: '', speed_test: '' });

  const fetchOrders = () => axios.get('/api/orders').then(res => setOrders(res.data.filter((o: Order) => o.status !== 'Finalizado' && o.status !== 'Cancelado')));
  useEffect(() => { fetchOrders(); }, []);

  const handlePhoto = (key: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPhotos(prev => ({ ...prev, [key]: reader.result as string }));
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    if (!selectedOrder) return;
    await axios.put(`/api/orders/${selectedOrder.id}/manage`, {
      status: selectedOrder.status,
      materials: selectedOrder.materials,
      drop_metrage: selectedOrder.drop_metrage,
      num_initial: selectedOrder.num_initial,
      num_final: selectedOrder.num_final,
      total_used: selectedOrder.total_used,
      photos: JSON.stringify(photos)
    });
    alert('Fotos salvas com sucesso!');
    fetchOrders();
    setSelectedOrder(null);
  };

  const photoLabels: Record<string, string> = {
    cto: 'CTO Aberta (Ancoragem)',
    cto_closed: 'CTO Fechada',
    cto_signal: 'Sinal na CTO',
    client_signal: 'Sinal no Cliente',
    onu_location: 'Local da ONU',
    speed_test: 'Teste de Velocidade'
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-900">Fotos Exigidas</h2>
        <p className="text-gray-500">Utilize a câmera do celular para registrar as fotos obrigatórias da instalação.</p>
      </div>

      {!selectedOrder ? (
        <div className="grid grid-cols-1 gap-4">
          {orders.map(o => (
            <Card key={o.id} onClick={() => {
              setSelectedOrder(o);
              setPhotos(o.photos ? JSON.parse(o.photos) : { cto: '', cto_closed: '', cto_signal: '', client_signal: '', onu_location: '', speed_test: '' });
            }} className="hover:border-blue-200 transition-all cursor-pointer">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-bold text-lg">#{o.id} - {o.client_name}</p>
                  <p className="text-sm text-gray-500">{o.client_address}</p>
                </div>
                <ChevronRight className="text-gray-400" />
              </div>
            </Card>
          ))}
          {orders.length === 0 && <p className="text-center py-12 text-gray-500">Nenhuma ordem pendente encontrada.</p>}
        </div>
      ) : (
        <Card className="space-y-6">
          <div className="flex items-center justify-between border-b pb-4">
            <h3 className="font-bold text-lg">Registrar Fotos - OS #{selectedOrder.id}</h3>
            <button onClick={() => setSelectedOrder(null)} className="text-gray-400 hover:text-gray-600"><X /></button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Object.entries(photoLabels).map(([key, label]) => (
              <div key={key} className="space-y-2">
                <label className="text-sm font-bold text-gray-700">{label}</label>
                <div className="relative aspect-video bg-gray-50 rounded-xl border-2 border-dashed border-gray-200 flex items-center justify-center overflow-hidden group">
                  {(photos as any)[key] ? (
                    <>
                      <img src={(photos as any)[key]} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-2">
                        <label className="p-2 bg-white rounded-full text-blue-600 cursor-pointer shadow-lg">
                          <Camera className="w-5 h-5" />
                          <input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => handlePhoto(key, e)} />
                        </label>
                        <button onClick={() => setPhotos(prev => ({ ...prev, [key]: '' }))} className="p-2 bg-white rounded-full text-red-600 shadow-lg">
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    </>
                  ) : (
                    <label className="flex flex-col items-center gap-2 cursor-pointer text-gray-400 hover:text-blue-600 transition-all">
                      <Camera className="w-8 h-8" />
                      <span className="text-xs font-bold uppercase">Tirar Foto</span>
                      <input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => handlePhoto(key, e)} />
                    </label>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-6 border-t flex gap-4">
            <Button onClick={() => setSelectedOrder(null)} className="flex-1 bg-gray-100">Cancelar</Button>
            <Button onClick={handleSave} className="flex-1 bg-blue-600 text-white">Salvar Fotos</Button>
          </div>
        </Card>
      )}
    </div>
  );
};

const Layout = ({ children }: { children: React.ReactNode }) => {
  const { user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/', roles: ['Administrador', 'Vendedor', 'Técnico'] },
    { icon: Users, label: 'Clientes', path: '/clients', roles: ['Administrador', 'Vendedor'] },
    { icon: ClipboardList, label: 'Ordens', path: '/orders', roles: ['Administrador', 'Vendedor', 'Técnico'] },
    { icon: Package, label: 'Baixar Material', path: '/tech/materials', roles: ['Técnico'] },
    { icon: Camera, label: 'Fotos Exigidas', path: '/tech/photos', roles: ['Técnico'] },
    { icon: UserCircle, label: 'Usuários', path: '/users', roles: ['Administrador'] },
    { icon: Package, label: 'Planos', path: '/plans', roles: ['Administrador'] },
    { icon: FileText, label: 'Relatórios', path: '/reports', roles: ['Administrador'] },
    { icon: UserCircle, label: 'Meu Perfil', path: '/profile', roles: ['Administrador', 'Vendedor', 'Técnico'] },
  ];

  const filteredMenu = menuItems.filter(item => item.roles.includes(user?.role || ''));

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar Desktop */}
      <aside className={`hidden lg:flex flex-col ${isCollapsed ? 'w-20' : 'w-64'} bg-white border-r border-gray-100 shadow-sm fixed h-full transition-all duration-300 z-50`}>
        <div className={`p-6 flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'} border-b relative`}>
          {!isCollapsed && (
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white flex-shrink-0">
                <Wifi className="w-6 h-6" />
              </div>
              <div className="whitespace-nowrap">
                <h1 className="font-bold text-gray-900 leading-tight">JD TELECOM</h1>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest">Gold Fibra</p>
              </div>
            </div>
          )}
          {isCollapsed && (
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white">
              <Wifi className="w-6 h-6" />
            </div>
          )}
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)}
            className={`absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-white border border-gray-100 rounded-full flex items-center justify-center text-gray-400 hover:text-blue-600 shadow-sm transition-all`}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {filteredMenu.map(item => (
            <Link 
              key={item.path} 
              to={item.path}
              title={isCollapsed ? item.label : ''}
              className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3 px-4'} py-3 rounded-xl transition-all ${
                location.pathname === item.path 
                ? 'bg-blue-50 text-blue-600 font-bold' 
                : 'text-gray-500 hover:bg-gray-50'
              }`}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!isCollapsed && <span className="whitespace-nowrap">{item.label}</span>}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t">
          <button 
            onClick={logout} 
            title={isCollapsed ? 'Sair' : ''}
            className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3 px-4'} py-3 w-full text-red-500 hover:bg-red-50 rounded-xl transition-all`}
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {!isCollapsed && <span className="whitespace-nowrap">Sair</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`flex-1 ${isCollapsed ? 'lg:ml-20' : 'lg:ml-64'} transition-all duration-300`}>
        {/* Header Mobile */}
        <header className="lg:hidden bg-white border-b p-4 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-2">
            <Wifi className="text-blue-600 w-6 h-6" />
            <span className="font-bold">JD TELECOM</span>
          </div>
          <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 text-gray-500">
            {isMenuOpen ? <X /> : <Menu />}
          </button>
        </header>

        {/* Mobile Menu Overlay */}
        <AnimatePresence>
          {isMenuOpen && (
            <>
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsMenuOpen(false)}
                className="lg:hidden fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
              />
              <motion.div 
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="lg:hidden fixed inset-y-0 left-0 w-72 bg-white z-50 shadow-2xl flex flex-col"
              >
                <div className="p-6 flex items-center justify-between border-b">
                  <div className="flex items-center gap-2">
                    <Wifi className="text-blue-600 w-6 h-6" />
                    <span className="font-bold">JD TELECOM</span>
                  </div>
                  <button onClick={() => setIsMenuOpen(false)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <X className="w-6 h-6" />
                  </button>
                </div>
                <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                  {filteredMenu.map(item => (
                    <Link 
                      key={item.path} 
                      to={item.path} 
                      onClick={() => setIsMenuOpen(false)}
                      className={`flex items-center gap-4 p-4 rounded-xl text-lg font-medium transition-all ${
                        location.pathname === item.path 
                        ? 'bg-blue-50 text-blue-600' 
                        : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <item.icon className={`w-6 h-6 ${location.pathname === item.path ? 'text-blue-600' : 'text-gray-400'}`} />
                      {item.label}
                    </Link>
                  ))}
                </nav>
                <div className="p-4 border-t">
                  <button onClick={logout} className="flex items-center gap-4 p-4 w-full text-lg font-medium text-red-500 hover:bg-red-50 rounded-xl transition-all">
                    <LogOut className="w-6 h-6" />
                    Sair
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

// --- App Root ---

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      axios.get('/api/me')
        .then(res => setUser(res.data))
        .catch(() => {
          localStorage.removeItem('token');
          delete axios.defaults.headers.common['Authorization'];
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (id: string, password?: string) => {
    const res = await axios.post('/api/login', { id, password });
    const { token, user } = res.data;
    localStorage.setItem('token', token);
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setUser(user);
  };

  const logout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      <Router>
        <Routes>
          {!user ? (
            <>
              <Route path="/login" element={<LoginPage />} />
              <Route path="*" element={<Navigate to="/login" />} />
            </>
          ) : (
            <>
              <Route path="/" element={<Layout><Dashboard /></Layout>} />
              <Route path="/clients" element={<Layout><ClientsPage /></Layout>} />
              <Route path="/orders" element={<Layout><OrdersPage /></Layout>} />
              {user.role === 'Técnico' && (
                <>
                  <Route path="/tech/materials" element={<Layout><TechMaterialsPage /></Layout>} />
                  <Route path="/tech/photos" element={<Layout><TechPhotosPage /></Layout>} />
                </>
              )}
              {user.role === 'Administrador' && (
                <>
                  <Route path="/users" element={<Layout><UsersPage /></Layout>} />
                  <Route path="/reports" element={<Layout><ReportsPage /></Layout>} />
                  <Route path="/plans" element={<Layout><PlansPage /></Layout>} />
                </>
              )}
              <Route path="/profile" element={<Layout><ProfilePage /></Layout>} />
              <Route path="*" element={<Navigate to="/" />} />
            </>
          )}
        </Routes>
      </Router>
    </AuthContext.Provider>
  );
}
