import { useEffect, useState } from 'react'
import { Plus, Search, Edit2, Trash2, Package, X, AlertTriangle } from 'lucide-react'
import toast from 'react-hot-toast'
import { produtosAPI } from '../services/api'

interface Produto {
  id: number
  codigo: string
  sku: string
  nome: string
  categoria_nome: string
  unidade_medida: string
  estoque_minimo: number
  estoque_atual: number
  ativo: boolean
}

interface Categoria { id: number; nome: string }

const unidades = [
  { value: 'UN', label: 'Unidade' },
  { value: 'CX', label: 'Caixa' },
  { value: 'PLT', label: 'Pallet' },
  { value: 'KG', label: 'Quilograma' },
  { value: 'LT', label: 'Litro' },
  { value: 'MT', label: 'Metro' },
  { value: 'PK', label: 'Pack' },
]

export default function ProdutosPage() {
  const [produtos, setProdutos] = useState<Produto[]>([])
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editando, setEditando] = useState<Produto | null>(null)
  const [form, setForm] = useState({
    codigo: '', sku: '', nome: '', descricao: '',
    categoria: '', unidade_medida: 'UN',
    peso_kg: '0', estoque_minimo: '0', custo_unitario: '0',
  })

  const load = async () => {
    setLoading(true)
    try {
      const [p, c] = await Promise.all([
        produtosAPI.list({ search }),
        produtosAPI.categorias(),
      ])
      setProdutos(p.data.results ?? p.data)
      setCategorias(c.data.results ?? c.data)
    } catch { toast.error('Erro ao carregar produtos.') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [search])

  const openCreate = () => {
    setEditando(null)
    setForm({ codigo: '', sku: '', nome: '', descricao: '', categoria: '', unidade_medida: 'UN', peso_kg: '0', estoque_minimo: '0', custo_unitario: '0' })
    setShowModal(true)
  }

  const openEdit = async (p: Produto) => {
    const { data } = await produtosAPI.get(p.id)
    setEditando(data)
    setForm({
      codigo: data.codigo, sku: data.sku, nome: data.nome,
      descricao: data.descricao || '', categoria: data.categoria || '',
      unidade_medida: data.unidade_medida, peso_kg: String(data.peso_kg),
      estoque_minimo: String(data.estoque_minimo), custo_unitario: String(data.custo_unitario),
    })
    setShowModal(true)
  }

  const handleSave = async () => {
    if (!form.codigo || !form.nome || !form.sku) {
      toast.error('Código, SKU e Nome são obrigatórios.')
      return
    }
    try {
      const payload = { ...form, categoria: form.categoria || null }
      if (editando) {
        await produtosAPI.update(editando.id, payload)
        toast.success('Produto atualizado!')
      } else {
        await produtosAPI.create(payload)
        toast.success('Produto criado!')
      }
      setShowModal(false)
      load()
    } catch (e: any) {
      toast.error(e.response?.data?.detail || 'Erro ao salvar produto.')
    }
  }

  const handleDelete = async (id: number, nome: string) => {
    if (!confirm(`Excluir o produto "${nome}"?`)) return
    try {
      await produtosAPI.delete(id)
      toast.success('Produto excluído.')
      load()
    } catch { toast.error('Não é possível excluir: produto com movimentações.') }
  }

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Produtos</h1>
          <p className="page-subtitle">Cadastro e gestão de produtos no armazém</p>
        </div>
        <div className="page-header-actions">
          <div className="search-bar">
            <Search className="search-bar-icon" />
            <input
              className="form-input"
              placeholder="Buscar por código, SKU ou nome..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button id="btn-novo-produto" className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} /> Novo Produto
          </button>
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Código</th>
                <th>SKU</th>
                <th>Nome</th>
                <th>Categoria</th>
                <th>Unid.</th>
                <th>Est. Mín.</th>
                <th>Estoque Atual</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9} style={{ textAlign: 'center', padding: '3rem' }}>
                  <div className="loading-spinner" style={{ margin: '0 auto' }} />
                </td></tr>
              ) : produtos.length === 0 ? (
                <tr><td colSpan={9}>
                  <div className="empty-state">
                    <div className="empty-state-icon"><Package size={28} /></div>
                    <div className="empty-state-title">Nenhum produto encontrado</div>
                    <div className="empty-state-subtitle">Clique em "Novo Produto" para começar.</div>
                    <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> Novo Produto</button>
                  </div>
                </td></tr>
              ) : produtos.map((p) => (
                <tr key={p.id}>
                  <td className="primary-col">{p.codigo}</td>
                  <td><span className="badge badge-muted">{p.sku}</span></td>
                  <td className="primary-col">{p.nome}</td>
                  <td>{p.categoria_nome || '—'}</td>
                  <td>{p.unidade_medida}</td>
                  <td>{p.estoque_minimo}</td>
                  <td>
                    <span style={{
                      fontWeight: 700,
                      color: p.estoque_atual < p.estoque_minimo && p.estoque_minimo > 0
                        ? 'var(--accent-rose)' : 'var(--accent-emerald)',
                      display: 'flex', alignItems: 'center', gap: '0.35rem',
                    }}>
                      {p.estoque_atual < p.estoque_minimo && p.estoque_minimo > 0 &&
                        <AlertTriangle size={13} />}
                      {p.estoque_atual}
                    </span>
                  </td>
                  <td>
                    {p.ativo
                      ? <span className="badge badge-success">Ativo</span>
                      : <span className="badge badge-muted">Inativo</span>}
                  </td>
                  <td>
                    <div className="flex gap-2">
                      <button className="btn btn-secondary btn-sm btn-icon" onClick={() => openEdit(p)} title="Editar">
                        <Edit2 size={13} />
                      </button>
                      <button className="btn btn-danger btn-sm btn-icon" onClick={() => handleDelete(p.id, p.nome)} title="Excluir">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">
                {editando ? 'Editar Produto' : 'Novo Produto'}
              </span>
              <button className="modal-close" onClick={() => setShowModal(false)}><X size={16} /></button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Código *</label>
                  <input className="form-input" value={form.codigo} onChange={e => setForm({...form, codigo: e.target.value})} placeholder="Ex: PROD-001" />
                </div>
                <div className="form-group">
                  <label className="form-label">SKU *</label>
                  <input className="form-input" value={form.sku} onChange={e => setForm({...form, sku: e.target.value})} placeholder="Ex: SKU-001" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Nome *</label>
                <input className="form-input" value={form.nome} onChange={e => setForm({...form, nome: e.target.value})} placeholder="Nome do produto" />
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Categoria</label>
                  <select className="form-select" value={form.categoria} onChange={e => setForm({...form, categoria: e.target.value})}>
                    <option value="">— Sem categoria —</option>
                    {categorias.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Unidade de Medida</label>
                  <select className="form-select" value={form.unidade_medida} onChange={e => setForm({...form, unidade_medida: e.target.value})}>
                    {unidades.map(u => <option key={u.value} value={u.value}>{u.label}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-grid-3">
                <div className="form-group">
                  <label className="form-label">Peso (kg)</label>
                  <input type="number" className="form-input" value={form.peso_kg} onChange={e => setForm({...form, peso_kg: e.target.value})} min="0" step="0.001" />
                </div>
                <div className="form-group">
                  <label className="form-label">Estoque Mínimo</label>
                  <input type="number" className="form-input" value={form.estoque_minimo} onChange={e => setForm({...form, estoque_minimo: e.target.value})} min="0" />
                </div>
                <div className="form-group">
                  <label className="form-label">Custo Unitário (R$)</label>
                  <input type="number" className="form-input" value={form.custo_unitario} onChange={e => setForm({...form, custo_unitario: e.target.value})} min="0" step="0.01" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Descrição</label>
                <textarea className="form-textarea" value={form.descricao} onChange={e => setForm({...form, descricao: e.target.value})} placeholder="Descrição opcional..." rows={3} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={handleSave}>
                {editando ? 'Salvar Alterações' : 'Criar Produto'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
