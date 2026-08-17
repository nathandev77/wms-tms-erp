# WMS Logística 🚚📦

Sistema de Gerenciamento de Armazém (WMS) completo para logística.

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Backend | Python 3.13 + Django 5.1 + DRF 3.15 |
| Auth | SimpleJWT 5.3 |
| Banco | PostgreSQL 16 |
| Cache | Redis 7 |
| Frontend | React 19 + TypeScript 5 + Vite 6 |
| Estado | Zustand 5 |
| Gráficos | Recharts 2 |
| Ícones | Lucide React |
| Deploy | Docker + Docker Compose |

---

## 🚀 Como Rodar

### Opção 1: Docker (Recomendado)

```bash
docker-compose up --build
```

Acesse:
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:8000/api
- **Swagger Docs:** http://localhost:8000/api/docs
- **Django Admin:** http://localhost:8000/admin

### Opção 2: Manual (Desenvolvimento)

**Backend:**
```bash
cd backend

# Criar e ativar virtualenv
python -m venv venv
venv\Scripts\activate       # Windows
# source venv/bin/activate  # Linux/Mac

# Instalar dependências
pip install -r requirements.txt

# Configurar banco (certifique-se que PostgreSQL está rodando)
python manage.py migrate

# Criar superusuário
python manage.py createsuperuser

# Rodar servidor
python manage.py runserver
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

---

## 👤 Credenciais Padrão

Após rodar `createsuperuser`, use as credenciais criadas para login.

No admin Django (`/admin`), crie também usuários com perfis:
- **admin** - Acesso total
- **supervisor** - Gestão operacional
- **operador** - Operações do dia a dia

---

## 📦 Módulos do Sistema

| Módulo | Descrição |
|--------|-----------|
| 🏠 Dashboard | KPIs, gráficos e alertas em tempo real |
| 📦 Produtos | CRUD completo com categorias e alertas |
| 🏭 Armazém | Mapa visual de ruas, prateleiras e posições |
| 📊 Estoque | Saldo por produto e movimentações |
| 📥 Recebimento | Entrada de NFs e conferência |
| 📤 Expedição | Pedidos, picking e saída |
| 📈 Relatórios | Gráficos e exportação CSV |

---

## 🗄️ Estrutura do Projeto

```
WMS E TMS E ERP/
├── docker-compose.yml
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── manage.py
│   ├── config/          # Settings, URLs
│   ├── core/            # Usuários e auth
│   ├── produtos/        # Cadastro de produtos
│   ├── armazem/         # Endereçamento
│   ├── estoque/         # Saldo e movimentações
│   ├── recebimento/     # Entrada de NFs
│   ├── expedicao/       # Pedidos e picking
│   └── relatorios/      # KPIs e relatórios
└── frontend/
    ├── Dockerfile
    ├── package.json
    └── src/
        ├── pages/       # 7 páginas principais
        ├── components/  # Layout, Sidebar, Header
        ├── services/    # API client (Axios)
        └── store/       # Estado global (Zustand)
```

---

## 🔜 Próximos Módulos (TMS e ERP)

- **TMS:** Frota, motoristas, rotas, rastreamento, CT-e
- **ERP:** Financeiro, fiscal (NF-e), contas a pagar/receber
