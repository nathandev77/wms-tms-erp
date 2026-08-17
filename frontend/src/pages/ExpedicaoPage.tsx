import { useEffect, useState } from 'react'
import { Plus, Search, Play, CheckCircle, Send, X, Truck } from 'lucide-react'
import toast from 'react-hot-toast'
import { expedicaoAPI } from '../services/api'

interface Pedido {
  id: number; numero: string; cliente: string;
  status: string; status_display: string;
  prioridade: string; prioridade_display: string;
  data_pedido: string; data_prevista: string | null;
  total_itens: number;
}

const statusBadge: Record<string, string> = {
  aberto: 'badge-primary',
  em_picking: 'badge-warning',
  aguardando_embalagem: 'badge-cyan',
  embalado: 'badge-purple',
  expedido: 'badge-success',
  cancelado: 'badge-danger',
}

const prioridadeBadge: Record<string, string> = {
  baixa: 'badge-muted',
  normal: 'badge-primary',
  alta: 'badge-warning',
  urgente: 'badge-danger',
}

export default function ExpedicaoPage() {
  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({
    numero: '', cliente: '', cnpj_cpf_cliente: '',
    endereco_entrega: '', prioridade: 'normal',
    data_prevista: '', observacao: '',
  })

  const load = async () => {
    setLoading(true)
    try {
      const params: any = { search }
      if (filterStatus) params.status = filterStatus
      const { data } = await expedicaoAPI.list(params)
      setPedidos(data.results ?? data)
    } catch { toast.error('Erro ao carregar pedidos.') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [search, filterStatus])

  const handleCreate = async () => {
    if (!form.numero || !form.cliente) {
      toast.error('Número e cliente são obrigatórios.')
      return
    }
    try {
      await expedicaoAPI.create({ ...form, data_prevista: form.data_prevista || null })
      toast.success('Pedido criado!')
      setShowModal(false)
      setForm({ numero: '', cliente: '', cnpj_cpf_cliente: '', endereco_entrega: '', prioridade: 'normal', data_prevista: '', observacao: '' })
      load()
    } catch (e: any) {
      toast.error(e.response?.data?.detail || 'Erro ao criar pedido.')
    }
  }

  const handleIniciarPicking = async (id: number) => {
    try {
      await expedicaoAPI.iniciarPicking(id)
      toast.success('Picking iniciado!')
      load()
    } catch (e: any) { toast.error(e.response?.data?.detail || 'Erro.') }
  }

  const handleConcluirPicking = async (id: number) => {
    if (!confirm('Confirmar conclusão do picking?')) return
    try {
      await expedicaoAPI.concluirPicking(id)
      toast.success('Picking concluído! Estoque baixado.')
      load()
    } catch (e: any) { toast.error(e.response?.data?.detail || 'Erro.') }
  }

  const handleExpedir = async (id: number) => {
    if (!confirm('Confirmar expedição do pedido?')) return
    try {
      await expedicaoAPI.expedir(id)
      toast.success('Pedido expedido com sucesso!')
      load()
    } catch (e: any) { toast.error(e.response?.data?.detail || 'Erro.') }
  }

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Expedição</h1>
          <p className="page-subtitle">Pedidos, picking e saída de mercadorias</p>
        </div>
        <div className="page-header-actions">
          <div className="search-bar">
            <Search className="search-bar-icon" />
            <input className="form-input" placeholder="Buscar por pedido ou cliente..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="form-select" style={{ minWidth: 160 }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="">Todos os Status</option>
            <option value="aberto">Aberto</option>
            <option value="em_picking">Em Picking</option>
            <option value="aguardando_embalagem">Aguardando Embalagem</option>
            <option value="embalado">Embalado</option>
            <option value="expedido">Expedido</option>
          </select>
          <button id="btn-novo-pedido" className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={16} /> Novo Pedido
          </button>
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Número</th>
                <th>Cliente</th>
                <th>Prioridade</th>
                <th>Itens</th>
                <th>Data Pedido</th>
                <th>Prev. Entrega</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: '3rem' }}>
                  <div className="loading-spinner" style={{ margin: '0 auto' }} />
                </td></tr>
              ) : pedidos.length === 0 ? (
                <tr><td colSpan={8}>
                  <div className="empty-state">
                    <div className="empty-state-icon"><Truck size={28} /></div>
                    <div className="empty-state-title">Nenhum pedido encontrado</div>
                    <div className="empty-state-subtitle">Crie um pedido de expedição para começar.</div>
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={16} /> Novo Pedido</button>
                  </div>
                </td></tr>
              ) : pedidos.map(p => (
                <tr key={p.id}>
                  <td className="primary-col">#{p.numero}</td>
                  <td className="primary-col">{p.cliente}</td>
                  <td><span className={`badge ${prioridadeBadge[p.prioridade]}`}>{p.prioridade_display}</span></td>
                  <td>{p.total_itens}</td>
                  <td style={{ whiteSpace: 'nowrap', fontSize: 'var(--font-size-xs)' }}>
                    {new Date(p.data_pedido).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    {p.data_prevista
                      ? new Date(p.data_prevista + 'T00:00:00').toLocaleDateString('pt-BR')
                      : '—'}
                  </td>
                  <td><span className={`badge ${statusBadge[p.status]}`}>{p.status_display}</span></td>
                  <td>
                    <div className="flex gap-2">
                      {p.status === 'aberto' && (
                        <button className="btn btn-secondary btn-sm" onClick={() => handleIniciarPicking(p.id)}>
                          <Play size={12} /> Picking
                        </button>
                      )}
                      {p.status === 'em_picking' && (
                        <button className="btn btn-primary btn-sm" onClick={() => handleConcluirPicking(p.id)}>
                          <CheckCircle size={12} /> Concluir
                        </button>
                      )}
                      {['aguardando_embalagem', 'embalado'].includes(p.status) && (
                        <button className="btn btn-success btn-sm" onClick={() => handleExpedir(p.id)}>
                          <Send size={12} /> Expedir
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
              <span className="modal-title">Novo Pedido de Expedição</span>
              <button className="modal-close" onClick={() => setShowModal(false)}><X size={16} /></button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Número do Pedido *</label>
                  <input className="form-input" value={form.numero} onChange={e => setForm({...form, numero: e.target.value})} placeholder="Ex: PED-2024-001" />
                </div>
                <div className="form-group">
                  <label className="form-label">Prioridade</label>
                  <select className="form-select" value={form.prioridade} onChange={e => setForm({...form, prioridade: e.target.value})}>
                    <option value="baixa">Baixa</option>
                    <option value="normal">Normal</option>
                    <option value="alta">Alta</option>
                    <option value="urgente">Urgente</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Cliente *</label>
                <input className="form-input" value={form.cliente} onChange={e => setForm({...form, cliente: e.target.value})} placeholder="Nome do cliente" />
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">CPF/CNPJ do Cliente</label>
                  <input className="form-input" value={form.cnpj_cpf_cliente} onChange={e => setForm({...form, cnpj_cpf_cliente: e.target.value})} placeholder="00.000.000/0001-00" />
                </div>
                <div className="form-group">
                  <label className="form-label">Previsão de Entrega</label>
                  <input type="date" className="form-input" value={form.data_prevista} onChange={e => setForm({...form, data_prevista: e.target.value})} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Endereço de Entrega</label>
                <textarea className="form-textarea" rows={2} value={form.endereco_entrega} onChange={e => setForm({...form, endereco_entrega: e.target.value})} placeholder="Rua, número, bairro, cidade — UF, CEP" />
              </div>
              <div className="form-group">
                <label className="form-label">Observação</label>
                <textarea className="form-textarea" rows={2} value={form.observacao} onChange={e => setForm({...form, observacao: e.target.value})} placeholder="Observações do pedido..." />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={handleCreate}><Plus size={15} /> Criar Pedido</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
