import { useEffect, useState } from 'react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts'
import {
  Warehouse, Package, ArrowDownToLine, ArrowUpFromLine,
  AlertTriangle, ClipboardList, TrendingUp, Activity,
} from 'lucide-react'
import { relatoriosAPI } from '../services/api'
import toast from 'react-hot-toast'

interface KPIs {
  armazem: { total_posicoes: number; posicoes_livres: number; posicoes_ocupadas: number; percentual_ocupacao: number }
  produtos: { total: number; estoque_baixo: number }
  movimentacoes: { entradas_hoje: number; saidas_hoje: number }
  recebimentos: { pendentes: number }
  pedidos: { abertos: number; urgentes: number }
}

interface MovData { data: string; tipo: string; total: number }

const COLORS = ['#2563eb', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6']

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip">
        <div className="custom-tooltip-label">{label}</div>
        {payload.map((p: any, i: number) => (
          <div key={i} className="custom-tooltip-item" style={{ color: p.color }}>
            <span>●</span> {p.name}: {p.value}
          </div>
        ))}
      </div>
    )
  }
  return null
}

export default function DashboardPage() {
  const [kpis, setKpis] = useState<KPIs | null>(null)
  const [movData, setMovData] = useState<MovData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [kpiRes, movRes] = await Promise.all([
          relatoriosAPI.dashboard(),
          relatoriosAPI.movimentacoes(14),
        ])
        setKpis(kpiRes.data)
        setMovData(movRes.data)
      } catch {
        toast.error('Erro ao carregar dashboard.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // Processa dados do gráfico de movimentações
  const chartData = (() => {
    const map: Record<string, { data: string; entradas: number; saidas: number }> = {}
    movData.forEach(({ data, tipo, total }) => {
      if (!map[data]) map[data] = { data, entradas: 0, saidas: 0 }
      if (tipo === 'entrada') map[data].entradas = total
      if (tipo === 'saida') map[data].saidas = total
    })
    return Object.values(map).slice(-14).map((d) => ({
      ...d,
      data: new Date(d.data + 'T00:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }),
    }))
  })()

  const armazemPieData = kpis ? [
    { name: 'Livres',   value: kpis.armazem.posicoes_livres },
    { name: 'Ocupadas', value: kpis.armazem.posicoes_ocupadas },
    { name: 'Outros',   value: kpis.armazem.total_posicoes - kpis.armazem.posicoes_livres - kpis.armazem.posicoes_ocupadas },
  ].filter(d => d.value > 0) : []

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner" />
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      {/* KPI Cards */}
      <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
        <div className="kpi-card">
          <div className="kpi-header">
            <div>
              <div className="kpi-value">{kpis?.armazem.total_posicoes ?? 0}</div>
              <div className="kpi-label">Total de Posições</div>
            </div>
            <div className="kpi-icon primary"><Warehouse size={22} /></div>
          </div>
          <div style={{ marginTop: '0.75rem' }}>
            <div className="flex items-center justify-between text-xs" style={{ marginBottom: '0.35rem' }}>
              <span className="text-muted">Ocupação</span>
              <span style={{ color: 'var(--primary-400)', fontWeight: 700 }}>
                {kpis?.armazem.percentual_ocupacao ?? 0}%
              </span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${kpis?.armazem.percentual_ocupacao ?? 0}%` }} />
            </div>
          </div>
        </div>

        <div className="kpi-card success">
          <div className="kpi-header">
            <div>
              <div className="kpi-value">{kpis?.armazem.posicoes_livres ?? 0}</div>
              <div className="kpi-label">Posições Livres</div>
            </div>
            <div className="kpi-icon success"><Activity size={22} /></div>
          </div>
          <div className="kpi-trend up">
            <TrendingUp size={14} /> Disponíveis para alocação
          </div>
        </div>

        <div className={`kpi-card ${(kpis?.produtos.estoque_baixo ?? 0) > 0 ? 'warning' : 'success'}`}>
          <div className="kpi-header">
            <div>
              <div className="kpi-value">{kpis?.produtos.total ?? 0}</div>
              <div className="kpi-label">Produtos Ativos</div>
            </div>
            <div className={`kpi-icon ${(kpis?.produtos.estoque_baixo ?? 0) > 0 ? 'warning' : 'success'}`}>
              <Package size={22} />
            </div>
          </div>
          {(kpis?.produtos.estoque_baixo ?? 0) > 0 && (
            <div className="kpi-trend down">
              <AlertTriangle size={14} /> {kpis?.produtos.estoque_baixo} com estoque baixo
            </div>
          )}
        </div>

        <div className={`kpi-card ${(kpis?.pedidos.urgentes ?? 0) > 0 ? 'danger' : ''}`}>
          <div className="kpi-header">
            <div>
              <div className="kpi-value">{kpis?.pedidos.abertos ?? 0}</div>
              <div className="kpi-label">Pedidos em Aberto</div>
            </div>
            <div className={`kpi-icon ${(kpis?.pedidos.urgentes ?? 0) > 0 ? 'danger' : 'cyan'}`}>
              <ClipboardList size={22} />
            </div>
          </div>
          {(kpis?.pedidos.urgentes ?? 0) > 0 && (
            <div className="kpi-trend down">
              <AlertTriangle size={14} /> {kpis?.pedidos.urgentes} urgente(s)
            </div>
          )}
        </div>
      </div>

      {/* Segunda linha — Movimentações hoje */}
      <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
        <div className="kpi-card">
          <div className="kpi-header">
            <div>
              <div className="kpi-value" style={{ color: 'var(--accent-emerald)' }}>
                {kpis?.movimentacoes.entradas_hoje ?? 0}
              </div>
              <div className="kpi-label">Entradas Hoje</div>
            </div>
            <div className="kpi-icon success"><ArrowDownToLine size={22} /></div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <div>
              <div className="kpi-value" style={{ color: 'var(--accent-cyan)' }}>
                {kpis?.movimentacoes.saidas_hoje ?? 0}
              </div>
              <div className="kpi-label">Saídas Hoje</div>
            </div>
            <div className="kpi-icon cyan"><ArrowUpFromLine size={22} /></div>
          </div>
        </div>

        <div className="kpi-card warning">
          <div className="kpi-header">
            <div>
              <div className="kpi-value" style={{ color: 'var(--accent-amber)' }}>
                {kpis?.recebimentos.pendentes ?? 0}
              </div>
              <div className="kpi-label">Recebimentos Pendentes</div>
            </div>
            <div className="kpi-icon warning"><ArrowDownToLine size={22} /></div>
          </div>
        </div>

        <div className="kpi-card purple">
          <div className="kpi-header">
            <div>
              <div className="kpi-value" style={{ color: 'var(--accent-purple)' }}>
                {kpis?.armazem.posicoes_ocupadas ?? 0}
              </div>
              <div className="kpi-label">Posições Ocupadas</div>
            </div>
            <div className="kpi-icon purple"><Warehouse size={22} /></div>
          </div>
        </div>
      </div>

      {/* Gráficos */}
      <div className="grid-2">
        {/* Gráfico de movimentações */}
        <div className="chart-wrapper col-span-2" style={{ gridColumn: 'span 1' }}>
          <div className="chart-title">
            <Activity size={18} style={{ color: 'var(--primary-400)' }} />
            Movimentações dos Últimos 14 Dias
          </div>
          {chartData.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <div className="empty-state-icon"><Activity size={24} /></div>
              <div className="empty-state-subtitle">Nenhuma movimentação registrada ainda.</div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={chartData} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
                <defs>
                  <linearGradient id="gradEntradas" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#10b981" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradSaidas" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#06b6d4" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="data" tick={{ fill: '#5a6785', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#5a6785', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" iconSize={8}
                  formatter={(v) => <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{v}</span>}
                />
                <Area type="monotone" dataKey="entradas" name="Entradas"
                  stroke="#10b981" strokeWidth={2} fill="url(#gradEntradas)" />
                <Area type="monotone" dataKey="saidas" name="Saídas"
                  stroke="#06b6d4" strokeWidth={2} fill="url(#gradSaidas)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Pizza do armazém */}
        <div className="chart-wrapper">
          <div className="chart-title">
            <Warehouse size={18} style={{ color: 'var(--accent-cyan)' }} />
            Ocupação do Armazém
          </div>
          {armazemPieData.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <div className="empty-state-icon"><Warehouse size={24} /></div>
              <div className="empty-state-subtitle">Nenhuma posição cadastrada.</div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={armazemPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {armazemPieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  formatter={(v) => <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{v}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  )
}
