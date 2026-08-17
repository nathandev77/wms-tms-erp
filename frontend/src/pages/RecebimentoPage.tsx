import { useEffect, useState } from 'react'
import { Plus, Search, Eye, CheckCircle, XCircle, ArrowDownToLine, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { recebimentoAPI } from '../services/api'

interface NF {
  id: number; numero_nf: string; serie: string;
  fornecedor: string; data_emissao: string;
  status: string; status_display: string;
  valor_total: string; total_itens: number;
}

const statusBadge: Record<string, string> = {
  rascunho: 'badge-muted',
  em_conferencia: 'badge-warning',
  concluido: 'badge-success',
  cancelado: 'badge-danger',
}

export default function RecebimentoPage() {
  const [nfs, setNfs] = useState<NF[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({
    numero_nf: '', serie: '1', fornecedor: '',
    cnpj_fornecedor: '', data_emissao: '',
    observacao: '', valor_total: '0',
  })

  const load = async () => {
    setLoading(true)
    try {
      const { data } = await recebimentoAPI.list({ search })
      setNfs(data.results ?? data)
    } catch { toast.error('Erro ao carregar recebimentos.') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [search])

  const handleCreate = async () => {
    if (!form.numero_nf || !form.fornecedor || !form.data_emissao) {
      toast.error('Preencha NF, fornecedor e data.')
      return
    }
    try {
      await recebimentoAPI.create(form)
      toast.success('Recebimento criado!')
      setShowModal(false)
      setForm({ numero_nf: '', serie: '1', fornecedor: '', cnpj_fornecedor: '', data_emissao: '', observacao: '', valor_total: '0' })
      load()
    } catch (e: any) {
      toast.error(e.response?.data?.detail || 'Erro ao criar recebimento.')
    }
  }

  const handleConcluir = async (id: number) => {
    if (!confirm('Confirmar a conclusão deste recebimento? O estoque será atualizado.')) return
    try {
      await recebimentoAPI.concluir(id)
      toast.success('Recebimento concluído! Estoque atualizado.')
      load()
    } catch (e: any) {
      toast.error(e.response?.data?.detail || 'Erro ao concluir recebimento.')
    }
  }

  const handleCancelar = async (id: number) => {
    if (!confirm('Cancelar este recebimento?')) return
    try {
      await recebimentoAPI.cancelar(id)
      toast.success('Recebimento cancelado.')
      load()
    } catch (e: any) {
      toast.error(e.response?.data?.detail || 'Erro ao cancelar.')
    }
  }

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Recebimento</h1>
          <p className="page-subtitle">Entrada de mercadorias e conferência de NF</p>
        </div>
        <div className="page-header-actions">
          <div className="search-bar">
            <Search className="search-bar-icon" />
            <input className="form-input" placeholder="Buscar por NF ou fornecedor..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button id="btn-novo-recebimento" className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={16} /> Nova NF
          </button>
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>NF</th>
                <th>Série</th>
                <th>Fornecedor</th>
                <th>Data Emissão</th>
                <th>Itens</th>
                <th>Valor Total</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: '3rem' }}>
                  <div className="loading-spinner" style={{ margin: '0 auto' }} />
                </td></tr>
              ) : nfs.length === 0 ? (
                <tr><td colSpan={8}>
                  <div className="empty-state">
                    <div className="empty-state-icon"><ArrowDownToLine size={28} /></div>
                    <div className="empty-state-title">Nenhum recebimento registrado</div>
                    <div className="empty-state-subtitle">Clique em "Nova NF" para registrar uma entrada de mercadoria.</div>
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={16} /> Nova NF</button>
                  </div>
                </td></tr>
              ) : nfs.map(nf => (
                <tr key={nf.id}>
                  <td className="primary-col">{nf.numero_nf}</td>
                  <td>{nf.serie}</td>
                  <td className="primary-col">{nf.fornecedor}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    {new Date(nf.data_emissao + 'T00:00:00').toLocaleDateString('pt-BR')}
                  </td>
                  <td>{nf.total_itens} iten(s)</td>
                  <td>
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(nf.valor_total))}
                  </td>
                  <td>
                    <span className={`badge ${statusBadge[nf.status] || 'badge-muted'}`}>
                      {nf.status_display}
                    </span>
                  </td>
                  <td>
                    <div className="flex gap-2">
                      {['rascunho', 'em_conferencia'].includes(nf.status) && (
                        <button
                          className="btn btn-success btn-sm"
                          onClick={() => handleConcluir(nf.id)}
                          title="Concluir recebimento"
                        >
                          <CheckCircle size={13} /> Concluir
                        </button>
                      )}
                      {nf.status !== 'concluido' && nf.status !== 'cancelado' && (
                        <button
                          className="btn btn-danger btn-sm btn-icon"
                          onClick={() => handleCancelar(nf.id)}
                          title="Cancelar"
                        >
                          <XCircle size={13} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Nova Nota Fiscal de Entrada</span>
              <button className="modal-close" onClick={() => setShowModal(false)}><X size={16} /></button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Número da NF *</label>
                  <input className="form-input" value={form.numero_nf} onChange={e => setForm({...form, numero_nf: e.target.value})} placeholder="Ex: 000001" />
                </div>
                <div className="form-group">
                  <label className="form-label">Série</label>
                  <input className="form-input" value={form.serie} onChange={e => setForm({...form, serie: e.target.value})} placeholder="1" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Fornecedor *</label>
                <input className="form-input" value={form.fornecedor} onChange={e => setForm({...form, fornecedor: e.target.value})} placeholder="Nome do fornecedor" />
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">CNPJ do Fornecedor</label>
                  <input className="form-input" value={form.cnpj_fornecedor} onChange={e => setForm({...form, cnpj_fornecedor: e.target.value})} placeholder="00.000.000/0001-00" />
                </div>
                <div className="form-group">
                  <label className="form-label">Data de Emissão *</label>
                  <input type="date" className="form-input" value={form.data_emissao} onChange={e => setForm({...form, data_emissao: e.target.value})} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Valor Total (R$)</label>
                <input type="number" className="form-input" value={form.valor_total} onChange={e => setForm({...form, valor_total: e.target.value})} min="0" step="0.01" />
              </div>
              <div className="form-group">
                <label className="form-label">Observação</label>
                <textarea className="form-textarea" value={form.observacao} onChange={e => setForm({...form, observacao: e.target.value})} placeholder="Observações da NF..." rows={3} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={handleCreate}><Plus size={15} /> Criar Recebimento</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
