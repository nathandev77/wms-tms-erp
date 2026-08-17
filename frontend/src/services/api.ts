import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Interceptor: adiciona token JWT em todas as requisições
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Interceptor: renova token ou redireciona para login
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config

    if (error.response?.status === 401 && !original._retry) {
      original._retry = true
      const refresh = localStorage.getItem('refresh_token')
      if (refresh) {
        try {
          const { data } = await axios.post(`${API_URL}/auth/token/refresh/`, { refresh })
          localStorage.setItem('access_token', data.access)
          api.defaults.headers.common['Authorization'] = `Bearer ${data.access}`
          original.headers.Authorization = `Bearer ${data.access}`
          return api(original)
        } catch {
          localStorage.clear()
          window.location.href = '/login'
        }
      } else {
        localStorage.clear()
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  },
)

export default api

// ─── Endpoints ─────────────────────────────────────────────
export const authAPI = {
  login: (username: string, password: string) =>
    api.post('/auth/token/', { username, password }),
  logout: (refresh: string) =>
    api.post('/auth/usuarios/logout/', { refresh }),
  me: () => api.get('/auth/usuarios/me/'),
}

export const produtosAPI = {
  list: (params?: object) => api.get('/produtos/', { params }),
  get: (id: number) => api.get(`/produtos/${id}/`),
  create: (data: object) => api.post('/produtos/', data),
  update: (id: number, data: object) => api.put(`/produtos/${id}/`, data),
  delete: (id: number) => api.delete(`/produtos/${id}/`),
  estoqueBaixo: () => api.get('/produtos/estoque-baixo/'),
  categorias: () => api.get('/produtos/categorias/'),
}

export const armazemAPI = {
  ruas: (params?: object) => api.get('/armazem/ruas/', { params }),
  mapa: () => api.get('/armazem/ruas/mapa/'),
  resumo: () => api.get('/armazem/ruas/resumo/'),
  posicoes: (params?: object) => api.get('/armazem/posicoes/', { params }),
  posicoesLivres: () => api.get('/armazem/posicoes/livres/'),
}

export const estoqueAPI = {
  posicoes: (params?: object) => api.get('/estoque/posicoes/', { params }),
  saldoPorProduto: () => api.get('/estoque/posicoes/saldo-por-produto/'),
  alertas: () => api.get('/estoque/posicoes/alertas/'),
  movimentacoes: (params?: object) => api.get('/estoque/movimentacoes/', { params }),
  inventarios: (params?: object) => api.get('/estoque/inventarios/', { params }),
}

export const recebimentoAPI = {
  list: (params?: object) => api.get('/recebimento/nf/', { params }),
  get: (id: number) => api.get(`/recebimento/nf/${id}/`),
  create: (data: object) => api.post('/recebimento/nf/', data),
  update: (id: number, data: object) => api.put(`/recebimento/nf/${id}/`, data),
  concluir: (id: number) => api.post(`/recebimento/nf/${id}/concluir/`),
  cancelar: (id: number) => api.post(`/recebimento/nf/${id}/cancelar/`),
  addItem: (data: object) => api.post('/recebimento/itens/', data),
  updateItem: (id: number, data: object) => api.patch(`/recebimento/itens/${id}/`, data),
}

export const expedicaoAPI = {
  list: (params?: object) => api.get('/expedicao/pedidos/', { params }),
  get: (id: number) => api.get(`/expedicao/pedidos/${id}/`),
  create: (data: object) => api.post('/expedicao/pedidos/', data),
  update: (id: number, data: object) => api.put(`/expedicao/pedidos/${id}/`, data),
  iniciarPicking: (id: number) => api.post(`/expedicao/pedidos/${id}/iniciar-picking/`),
  concluirPicking: (id: number) => api.post(`/expedicao/pedidos/${id}/concluir-picking/`),
  expedir: (id: number) => api.post(`/expedicao/pedidos/${id}/expedir/`),
  addItem: (data: object) => api.post('/expedicao/itens/', data),
}

export const relatoriosAPI = {
  dashboard: () => api.get('/relatorios/dashboard/'),
  movimentacoes: (dias?: number) =>
    api.get('/relatorios/movimentacoes/', { params: { dias } }),
  posicaoEstoque: () => api.get('/relatorios/posicao-estoque/'),
  pedidosPorStatus: () => api.get('/relatorios/pedidos-status/'),
}
