import { useEffect, useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
  AreaChart, Area,
} from 'recharts'
import { BarChart3, Download, RefreshCw, Package, Truck, Warehouse } from 'lucide-react'
import toast from 'react-hot-toast'
import { relatoriosAPI } from '../services/api'

const COLORS = ['#2563eb', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6']

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) {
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

export default function RelatoriosPage() {
  const [posicaoEstoque, setPosicaoEstoque] = useState<any[]>([])
  const [pedidosStatus, setPedidosStatus] = useState<any[]>([])
  const [movs, setMovs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dias, setDias] = useState(30)

  const load = async () => {
    setLoading(true)
    try {
      const [pe, ps, mv] = await Promise.all([
        relatoriosAPI.posicaoEstoque(),
        relatoriosAPI.pedidosPorStatus(),
        relatoriosAPI.movimentacoes(dias),
      ])
      setPosicaoEstoque(pe.data)
      setPedidosStatus(ps.data)
      setMovs(mv.data)
    } catch { toast.error('Erro ao carregar relatórios.') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [dias])

  // Processa movimentações para gráfico
  const movChart = (() => {
    const map: Record<string, { data: string; entradas: number; saidas: number }> = {}
    movs.forEach(({ data, tipo, total }: any) => {
      if (!map[data]) map[data] = { data, entradas: 0, saidas: 0 }
      if (tipo === 'entrada') map[data].entradas = total
      if (tipo === 'saida') map[data].saidas = total
    })
    return Object.values(map).map(d => ({
      ...d,
      data: new Date(d.data + 'T00:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }),
    }))
  })()

  const statusLabels: Record<string, string> = {
    aberto: 'Aberto', em_picking: 'Em Picking',
    aguardando_embalagem: 'Ag. Embalagem', embalado: 'Embalado',
    expedido: 'Expedido', cancelado: 'Cancelado',
  }

  const pedidosPieData = pedidosStatus.map(p => ({
    name: statusLabels[p.status] || p.status,
    value: p.total,
  }))

  // Top 10 produtos por estoque
  const topProdutos = [...posicaoEstoque]
    .sort((a, b) => b.quantidade_total - a.quantidade_total)
    .slice(0, 10)
    .map(p => ({
      nome: p.produto__nome.length > 20 ? p.produto__nome.slice(0, 20) + '…' : p.produto__nome,
      quantidade: p.quantidade_total,
      minimo: p.produto__estoque_minimo,
    }))

  const handleExport = () => {
    const csv = [
      'Código,Nome,Unidade,Estoque Mínimo,Estoque Atual',
      ...posicaoEstoque.map(p =>
        `${p.produto__codigo},"${p.produto__nome}",${p.produto__unidade_medida},${p.produto__estoque_minimo},${p.quantidade_total}`
      ),
    ].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `posicao-estoque-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Relatório exportado!')
  }

  if (loading) return (
    <div className="loading-container"><div className="loading-spinner" /></div>
  )

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Relatórios</h1>
          <p className="page-subtitle">Análises e indicadores do armazém</p>
        </div>
        <div className="page-header-actions">
          <select
            className="form-select"
            style={{ minWidth: 140 }}
            value={dias}
            onChange={e => setDias(Number(e.target.value))}
          >
            <option value={7}>Últimos 7 dias</option>
            <option value={14}>Últimos 14 dias</option>
            <option value={30}>Últimos 30 dias</option>
            <option value={90}>Últimos 90 dias</option>
          </select>
          <button className="btn btn-secondary" onClick={load}><RefreshCw size={15} /> Atualizar</button>
          <button className="btn btn-primary" onClick={handleExport}><Download size={15} /> Exportar CSV</button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Movimentações */}
        <div className="chart-wrapper">
          <div className="chart-title">
            <BarChart3 size={18} style={{ color: 'var(--primary-400)' }} />
            Movimentações por Período ({dias} dias)
          </div>
          {movChart.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <div className="empty-state-subtitle">Nenhuma movimentação neste período.</div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={movChart} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
                <defs>
                  <linearGradient id="gE" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#10b981" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gS" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#06b6d4" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="data" tick={{ fill: '#5a6785', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#5a6785', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" iconSize={8} formatter={v => <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{v}</span>} />
                <Area type="monotone" dataKey="entradas" name="Entradas" stroke="#10b981" strokeWidth={2} fill="url(#gE)" />
                <Area type="monotone" dataKey="saidas" name="Saídas" stroke="#06b6d4" strokeWidth={2} fill="url(#gS)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="grid-2">
          {/* Top produtos */}
          <div className="chart-wrapper">
            <div className="chart-title">
              <Package size={18} style={{ color: 'var(--accent-emerald)' }} />
              Top 10 Produtos por Estoque
            </div>
            {topProdutos.length === 0 ? (
              <div className="empty-state" style={{ padding: '2rem' }}>
                <div className="empty-state-subtitle">Nenhum produto com estoque.</div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={topProdutos} layout="vertical" margin={{ top: 0, right: 20, bottom: 0, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                  <XAxis type="number" tick={{ fill: '#5a6785', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="nome" tick={{ fill: '#94a3c0', fontSize: 11 }} axisLine={false} tickLine={false} width={120} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="quantidade" name="Estoque Atual" fill="#2563eb" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="minimo" name="Mínimo" fill="rgba(244,63,94,0.4)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Status de pedidos */}
          <div className="chart-wrapper">
            <div className="chart-title">
              <Truck size={18} style={{ color: 'var(--accent-cyan)' }} />
              Pedidos por Status
            </div>
            {pedidosPieData.length === 0 ? (
              <div className="empty-state" style={{ padding: '2rem' }}>
                <div className="empty-state-subtitle">Nenhum pedido registrado.</div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pedidosPieData}
                    cx="50%"
                    cy="45%"
                    innerRadius={65}
                    outerRadius={100}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pedidosPieData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend iconType="circle" iconSize={8} formatter={v => <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{v}</span>} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Tabela de posição de estoque */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <Warehouse size={18} style={{ color: 'var(--accent-purple)' }} />
            <span style={{ fontWeight: 700, fontSize: 'var(--font-size-base)', color: 'var(--text-primary)' }}>
              Posição de Estoque Completa
            </span>
            <span className="badge badge-muted" style={{ marginLeft: 'auto' }}>
              {posicaoEstoque.length} produto(s)
            </span>
          </div>
          <div className="card" style={{ padding: 0 }}>
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Produto</th>
                    <th>Unidade</th>
                    <th>Estoque Mínimo</th>
                    <th>Estoque Atual</th>
                    <th>Situação</th>
                  </tr>
                </thead>
                <tbody>
                  {posicaoEstoque.length === 0 ? (
                    <tr><td colSpan={6}>
                      <div className="empty-state" style={{ padding: '2rem' }}>
                        <div className="empty-state-subtitle">Nenhum saldo registrado.</div>
                      </div>
                    </td></tr>
                  ) : posicaoEstoque.map(p => {
                    const baixo = p.produto__estoque_minimo > 0 && p.quantidade_total < p.produto__estoque_minimo
                    return (
                      <tr key={p.produto__id}>
                        <td className="primary-col">{p.produto__codigo}</td>
                        <td className="primary-col">{p.produto__nome}</td>
                        <td>{p.produto__unidade_medida}</td>
                        <td>{p.produto__estoque_minimo}</td>
                        <td style={{ fontWeight: 800, color: baixo ? 'var(--accent-rose)' : 'var(--accent-emerald)' }}>
                          {p.quantidade_total}
                        </td>
                        <td>
                          {baixo
                            ? <span className="badge badge-danger">Estoque Baixo</span>
                            : <span className="badge badge-success">Normal</span>}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
