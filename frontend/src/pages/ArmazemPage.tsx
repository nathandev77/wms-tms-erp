import { useEffect, useState } from 'react'
import { Warehouse, RefreshCw, Info } from 'lucide-react'
import toast from 'react-hot-toast'
import { armazemAPI } from '../services/api'

interface Produto { id: number; codigo: string; nome: string; quantidade: number }
interface Posicao {
  id: number; codigo: string; nivel: number; status: string;
  tipo: string; endereco_completo: string; produto_alocado: Produto | null
}
interface Prateleira {
  id: number; codigo: string; posicoes: Posicao[]
}
interface Rua {
  id: number; codigo: string; descricao: string;
  total_posicoes: number; posicoes_livres: number;
  prateleiras: Prateleira[]
}

const statusColors: Record<string, string> = {
  livre:      'var(--accent-emerald)',
  ocupado:    'var(--primary-400)',
  bloqueado:  'var(--accent-rose)',
  reservado:  'var(--accent-amber)',
}

const statusBg: Record<string, string> = {
  livre:     'rgba(16,185,129,0.12)',
  ocupado:   'rgba(37,99,235,0.18)',
  bloqueado: 'rgba(244,63,94,0.12)',
  reservado: 'rgba(245,158,11,0.12)',
}

export default function ArmazemPage() {
  const [ruas, setRuas] = useState<Rua[]>([])
  const [resumo, setResumo] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Posicao | null>(null)
  const [ruaSelecionada, setRuaSelecionada] = useState<string>('all')

  const load = async () => {
    setLoading(true)
    try {
      const [mapaRes, resumoRes] = await Promise.all([
        armazemAPI.mapa(),
        armazemAPI.resumo(),
      ])
      setRuas(mapaRes.data)
      setResumo(resumoRes.data)
    } catch { toast.error('Erro ao carregar mapa do armazém.') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const ruasFiltradas = ruaSelecionada === 'all' ? ruas : ruas.filter(r => r.codigo === ruaSelecionada)

  if (loading) return (
    <div className="loading-container"><div className="loading-spinner" /></div>
  )

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Mapa do Armazém</h1>
          <p className="page-subtitle">Visualização de endereçamento e posições</p>
        </div>
        <div className="page-header-actions">
          <select
            className="form-select"
            style={{ minWidth: 160 }}
            value={ruaSelecionada}
            onChange={e => setRuaSelecionada(e.target.value)}
          >
            <option value="all">Todas as Ruas</option>
            {ruas.map(r => <option key={r.id} value={r.codigo}>Rua {r.codigo}</option>)}
          </select>
          <button className="btn btn-secondary" onClick={load}>
            <RefreshCw size={15} /> Atualizar
          </button>
        </div>
      </div>

      {/* Resumo */}
      {resumo && (
        <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
          {[
            { label: 'Total', value: resumo.total, color: 'var(--text-primary)' },
            { label: 'Livres', value: resumo.livre, color: 'var(--accent-emerald)' },
            { label: 'Ocupadas', value: resumo.ocupado, color: 'var(--primary-400)' },
            { label: 'Bloqueadas', value: resumo.bloqueado, color: 'var(--accent-rose)' },
          ].map((item) => (
            <div key={item.label} className="kpi-card">
              <div className="kpi-value" style={{ color: item.color, fontSize: '1.75rem' }}>
                {item.value}
              </div>
              <div className="kpi-label">{item.label}</div>
              {item.label !== 'Total' && resumo.total > 0 && (
                <div style={{ marginTop: '0.5rem' }}>
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${Math.round(item.value / resumo.total * 100)}%`,
                        background: item.color,
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Legenda */}
      <div className="flex gap-4 items-center" style={{ marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        {Object.entries(statusColors).map(([status, color]) => (
          <div key={status} className="flex items-center gap-2" style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>
            <div style={{ width: 12, height: 12, borderRadius: 3, background: color }} />
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </div>
        ))}
      </div>

      {/* Mapa */}
      {ruas.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon"><Warehouse size={28} /></div>
            <div className="empty-state-title">Armazém não configurado</div>
            <div className="empty-state-subtitle">Cadastre ruas, prateleiras e posições no admin do Django para visualizá-las aqui.</div>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {ruasFiltradas.map(rua => (
            <div key={rua.id} className="card">
              <div className="flex items-center justify-between" style={{ marginBottom: '1.25rem' }}>
                <div className="flex items-center gap-3">
                  <div style={{
                    background: 'var(--gradient-primary)', borderRadius: 'var(--radius-md)',
                    padding: '0.4rem 0.8rem', fontWeight: 800, fontSize: 'var(--font-size-sm)', color: 'white',
                  }}>
                    Rua {rua.codigo}
                  </div>
                  {rua.descricao && <span className="text-secondary text-sm">{rua.descricao}</span>}
                </div>
                <div className="flex gap-2" style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>
                  <span>{rua.posicoes_livres} livres</span>
                  <span>·</span>
                  <span>{rua.total_posicoes} total</span>
                </div>
              </div>

              {rua.prateleiras.map(prat => (
                <div key={prat.id} style={{ marginBottom: '0.875rem' }}>
                  <div style={{
                    fontSize: 'var(--font-size-xs)', fontWeight: 700,
                    color: 'var(--text-muted)', marginBottom: '0.5rem',
                    textTransform: 'uppercase', letterSpacing: '0.05em',
                  }}>
                    Prateleira {prat.codigo}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {prat.posicoes.map(pos => (
                      <button
                        key={pos.id}
                        onClick={() => setSelected(selected?.id === pos.id ? null : pos)}
                        title={pos.endereco_completo}
                        style={{
                          width: 52,
                          height: 52,
                          borderRadius: 'var(--radius-md)',
                          background: statusBg[pos.status] || 'var(--bg-elevated)',
                          border: `1.5px solid ${selected?.id === pos.id ? 'var(--primary-400)' : statusColors[pos.status] || 'var(--border-default)'}`,
                          color: statusColors[pos.status] || 'var(--text-muted)',
                          cursor: 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '1px',
                          transition: 'all 0.15s ease',
                          fontSize: '0.65rem',
                          fontWeight: 700,
                          transform: selected?.id === pos.id ? 'scale(1.08)' : 'scale(1)',
                        }}
                      >
                        <span>{pos.codigo}</span>
                        <span style={{ fontSize: '0.6rem', opacity: 0.7 }}>N{pos.nivel}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {/* Painel de detalhes da posição */}
      {selected && (
        <div style={{
          position: 'fixed', right: '1.5rem', bottom: '1.5rem',
          width: 280, background: 'var(--bg-surface)',
          border: '1px solid var(--border-default)',
          borderRadius: 'var(--radius-xl)', padding: '1.25rem',
          boxShadow: 'var(--shadow-lg)', zIndex: 150,
          animation: 'slideUp 0.2s ease',
        }}>
          <div className="flex items-center justify-between" style={{ marginBottom: '1rem' }}>
            <div className="flex items-center gap-2">
              <Info size={16} style={{ color: 'var(--primary-400)' }} />
              <span style={{ fontWeight: 700, fontSize: 'var(--font-size-sm)', color: 'var(--text-primary)' }}>
                Posição
              </span>
            </div>
            <button className="modal-close" onClick={() => setSelected(null)}>
              ✕
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: 'var(--font-size-sm)' }}>
            <div className="flex justify-between">
              <span className="text-muted">Endereço</span>
              <span className="font-bold">{selected.endereco_completo}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Status</span>
              <span style={{ color: statusColors[selected.status], fontWeight: 700, textTransform: 'capitalize' }}>
                {selected.status}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Tipo</span>
              <span style={{ color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                {selected.tipo}
              </span>
            </div>
            {selected.produto_alocado && (
              <>
                <div style={{ borderTop: '1px solid var(--border-subtle)', marginTop: '0.5rem', paddingTop: '0.5rem' }}>
                  <div className="text-muted text-xs" style={{ marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Produto
                  </div>
                  <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {selected.produto_alocado.nome}
                  </div>
                  <div style={{ color: 'var(--text-muted)', fontSize: 'var(--font-size-xs)' }}>
                    {selected.produto_alocado.codigo}
                  </div>
                  <div style={{ marginTop: '0.5rem', color: 'var(--accent-emerald)', fontWeight: 700 }}>
                    Qtd: {selected.produto_alocado.quantidade}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
