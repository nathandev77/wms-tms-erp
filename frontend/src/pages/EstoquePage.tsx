import { useEffect, useState } from 'react'
import { Boxes, Search, AlertTriangle, ArrowUpDown, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'
import { estoqueAPI } from '../services/api'

interface SaldoProduto {
  produto__id: number
  produto__codigo: string
  produto__nome: string
  produto__estoque_minimo: number
  produto__unidade_medida: string
  quantidade_total: number
}

interface Movimentacao {
  id: number
  tipo: string
  tipo_display: string
  produto_nome: string
  quantidade: number
  documento_ref: string
  usuario_nome: string
  created_at: string
}

const tipoColors: Record<string, string> = {
  entrada: 'badge-success',
  saida: 'badge-cyan',
  transferencia: 'badge-purple',
  ajuste_positivo: 'badge-primary',
  ajuste_negativo: 'badge-warning',
  inventario: 'badge-muted',
}

export default function EstoquePage() {
  const [saldos, setSaldos] = useState<SaldoProduto[]>([])
  const [movs, setMovs] = useState<Movimentacao[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState<'saldo' | 'movimentacoes'>('saldo')

  const load = async () => {
    setLoading(true)
    try {
      const [s, m] = await Promise.all([
        estoqueAPI.saldoPorProduto(),
        estoqueAPI.movimentacoes({ ordering: '-created_at' }),
      ])
      setSaldos(s.data)
      setMovs(m.data.results ?? m.data)
    } catch { toast.error('Erro ao carregar estoque.') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const filteredSaldos = saldos.filter(s =>
    s.produto__nome.toLowerCase().includes(search.toLowerCase()) ||
    s.produto__codigo.toLowerCase().includes(search.toLowerCase())
  )

  const alertas = saldos.filter(s =>
    s.produto__estoque_minimo > 0 && s.quantidade_total < s.produto__estoque_minimo
  )

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Estoque</h1>
          <p className="page-subtitle">Saldo atual e histórico de movimentações</p>
        </div>
        <div className="page-header-actions">
          <div className="search-bar">
            <Search className="search-bar-icon" />
            <input className="form-input" placeholder="Buscar produto..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button className="btn btn-secondary" onClick={load}><RefreshCw size={15} /> Atualizar</button>
        </div>
      </div>

      {/* Alertas de estoque baixo */}
      {alertas.length > 0 && (
        <div style={{
          background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)',
          borderRadius: 'var(--radius-lg)', padding: '1rem 1.25rem',
          marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem',
        }}>
          <AlertTriangle size={20} style={{ color: 'var(--accent-amber)', flexShrink: 0 }} />
          <div>
            <span style={{ color: 'var(--accent-amber)', fontWeight: 700 }}>
              {alertas.length} produto{alertas.length > 1 ? 's' : ''} com estoque abaixo do mínimo:
            </span>
            <span style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)', marginLeft: '0.5rem' }}>
              {alertas.map(a => a.produto__nome).join(', ')}
            </span>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0' }}>
        {(['saldo', 'movimentacoes'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              padding: '0.75rem 1.25rem',
              fontFamily: 'var(--font-family)',
              fontSize: 'var(--font-size-sm)', fontWeight: 600,
              color: tab === t ? 'var(--primary-400)' : 'var(--text-muted)',
              borderBottom: `2px solid ${tab === t ? 'var(--primary-400)' : 'transparent'}`,
              transition: 'all 0.15s ease',
              display: 'flex', alignItems: 'center', gap: '0.5rem',
            }}
          >
            {t === 'saldo' ? <Boxes size={15} /> : <ArrowUpDown size={15} />}
            {t === 'saldo' ? 'Posição de Estoque' : 'Movimentações'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading-container"><div className="loading-spinner" /></div>
      ) : tab === 'saldo' ? (
        <div className="card" style={{ padding: 0 }}>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Produto</th>
                  <th>Unidade</th>
                  <th>Est. Mínimo</th>
                  <th>Estoque Atual</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredSaldos.length === 0 ? (
                  <tr><td colSpan={6}>
                    <div className="empty-state">
                      <div className="empty-state-icon"><Boxes size={28} /></div>
                      <div className="empty-state-title">Nenhum saldo registrado</div>
                    </div>
                  </td></tr>
                ) : filteredSaldos.map(s => {
                  const baixo = s.produto__estoque_minimo > 0 && s.quantidade_total < s.produto__estoque_minimo
                  return (
                    <tr key={s.produto__id}>
                      <td className="primary-col">{s.produto__codigo}</td>
                      <td className="primary-col">{s.produto__nome}</td>
                      <td>{s.produto__unidade_medida}</td>
                      <td>{s.produto__estoque_minimo}</td>
                      <td>
                        <span style={{
                          fontWeight: 800, fontSize: 'var(--font-size-base)',
                          color: baixo ? 'var(--accent-rose)' : 'var(--accent-emerald)',
                          display: 'flex', alignItems: 'center', gap: '0.35rem',
                        }}>
                          {baixo && <AlertTriangle size={14} />}
                          {s.quantidade_total}
                        </span>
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
      ) : (
        <div className="card" style={{ padding: 0 }}>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Data/Hora</th>
                  <th>Tipo</th>
                  <th>Produto</th>
                  <th>Quantidade</th>
                  <th>Documento</th>
                  <th>Usuário</th>
                </tr>
              </thead>
              <tbody>
                {movs.length === 0 ? (
                  <tr><td colSpan={6}>
                    <div className="empty-state">
                      <div className="empty-state-icon"><ArrowUpDown size={28} /></div>
                      <div className="empty-state-title">Nenhuma movimentação registrada</div>
                    </div>
                  </td></tr>
                ) : movs.map(m => (
                  <tr key={m.id}>
                    <td style={{ whiteSpace: 'nowrap', fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>
                      {new Date(m.created_at).toLocaleString('pt-BR')}
                    </td>
                    <td><span className={`badge ${tipoColors[m.tipo] || 'badge-muted'}`}>{m.tipo_display}</span></td>
                    <td className="primary-col">{m.produto_nome}</td>
                    <td style={{ fontWeight: 700, color: ['entrada','ajuste_positivo'].includes(m.tipo) ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
                      {['entrada','ajuste_positivo'].includes(m.tipo) ? '+' : '-'}{m.quantidade}
                    </td>
                    <td>{m.documento_ref || '—'}</td>
                    <td>{m.usuario_nome || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
