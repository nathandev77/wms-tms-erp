"""
Script para popular o banco com dados de demonstração.
Rodar: python manage.py shell --settings=config.settings_dev < seed_demo.py
"""
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings_dev')
django.setup()

from datetime import date, timedelta
from django.utils import timezone
from core.models import CustomUser
from produtos.models import Categoria, Produto
from armazem.models import Rua, Prateleira, Posicao
from estoque.models import EstoquePosicao, Movimentacao
from recebimento.models import RecebimentoNF, ItemRecebimento
from expedicao.models import PedidoExpedicao, ItemPedido

print("=" * 60)
print("  SEED DE DADOS DE DEMONSTRAÇÃO - WMS Logística")
print("=" * 60)

# ─── 1. Usuários ────────────────────────────────────────────
print("\n📌 Criando usuários...")
admin_user, created = CustomUser.objects.get_or_create(
    username='admin',
    defaults={
        'email': 'admin@wms.com',
        'first_name': 'Administrador',
        'last_name': 'WMS',
        'perfil': 'admin',
        'is_staff': True,
        'is_superuser': True,
    }
)
if created:
    admin_user.set_password('admin123')
    admin_user.save()
    print("  ✅ Superusuário 'admin' criado (senha: admin123)")
else:
    print("  ⏩ Superusuário 'admin' já existe")

supervisor, created = CustomUser.objects.get_or_create(
    username='supervisor',
    defaults={
        'email': 'supervisor@wms.com',
        'first_name': 'Carlos',
        'last_name': 'Silva',
        'perfil': 'supervisor',
        'is_staff': True,
    }
)
if created:
    supervisor.set_password('sup123')
    supervisor.save()
    print("  ✅ Supervisor 'supervisor' criado (senha: sup123)")

operador, created = CustomUser.objects.get_or_create(
    username='operador',
    defaults={
        'email': 'operador@wms.com',
        'first_name': 'João',
        'last_name': 'Santos',
        'perfil': 'operador',
    }
)
if created:
    operador.set_password('op123')
    operador.save()
    print("  ✅ Operador 'operador' criado (senha: op123)")

# ─── 2. Categorias ──────────────────────────────────────────
print("\n📌 Criando categorias...")
categorias_data = [
    ('Eletrônicos', 'Equipamentos e dispositivos eletrônicos'),
    ('Alimentos', 'Produtos alimentícios e bebidas'),
    ('Limpeza', 'Produtos de limpeza e higiene'),
    ('Escritório', 'Material de escritório e papelaria'),
    ('Ferramentas', 'Ferramentas manuais e elétricas'),
    ('Automotivo', 'Peças e acessórios automotivos'),
]
categorias = {}
for nome, desc in categorias_data:
    cat, created = Categoria.objects.get_or_create(
        nome=nome, defaults={'descricao': desc}
    )
    categorias[nome] = cat
    if created:
        print(f"  ✅ Categoria '{nome}'")

# ─── 3. Produtos ────────────────────────────────────────────
print("\n📌 Criando produtos...")
produtos_data = [
    ('PRD001', 'SKU-EL-001', 'Notebook Dell Latitude 5540', 'Eletrônicos', 'UN', 2.1, 50, 200, 3500.00),
    ('PRD002', 'SKU-EL-002', 'Monitor LG 27" 4K', 'Eletrônicos', 'UN', 5.5, 30, 100, 1800.00),
    ('PRD003', 'SKU-EL-003', 'Teclado Mecânico Redragon', 'Eletrônicos', 'UN', 0.8, 100, 500, 250.00),
    ('PRD004', 'SKU-EL-004', 'Mouse Wireless Logitech', 'Eletrônicos', 'UN', 0.12, 200, 1000, 89.90),
    ('PRD005', 'SKU-AL-001', 'Café Especial Gourmet 1kg', 'Alimentos', 'KG', 1.0, 100, 500, 45.90),
    ('PRD006', 'SKU-AL-002', 'Água Mineral 500ml (CX 12)', 'Alimentos', 'CX', 6.5, 50, 300, 18.90),
    ('PRD007', 'SKU-LI-001', 'Detergente Industrial 5L', 'Limpeza', 'UN', 5.2, 40, 200, 32.50),
    ('PRD008', 'SKU-LI-002', 'Papel Toalha (PK 8 rolos)', 'Limpeza', 'PK', 3.0, 60, 400, 22.90),
    ('PRD009', 'SKU-ES-001', 'Resma Papel A4 500fls', 'Escritório', 'UN', 2.5, 80, 600, 28.90),
    ('PRD010', 'SKU-ES-002', 'Caneta Esferográfica (CX 50)', 'Escritório', 'CX', 0.5, 30, 200, 45.00),
    ('PRD011', 'SKU-FE-001', 'Furadeira Bosch 750W', 'Ferramentas', 'UN', 2.8, 15, 80, 420.00),
    ('PRD012', 'SKU-FE-002', 'Jogo Chaves Allen 9pcs', 'Ferramentas', 'UN', 0.4, 40, 200, 35.00),
    ('PRD013', 'SKU-AU-001', 'Óleo Motor 5W30 Sintético 1L', 'Automotivo', 'UN', 0.9, 100, 500, 42.90),
    ('PRD014', 'SKU-AU-002', 'Filtro de Ar Universal', 'Automotivo', 'UN', 0.3, 50, 300, 38.50),
    ('PRD015', 'SKU-EL-005', 'Headset Gamer HyperX Cloud', 'Eletrônicos', 'UN', 0.35, 40, 200, 320.00),
]
produtos = {}
for codigo, sku, nome, cat_nome, um, peso, est_min, est_max, custo in produtos_data:
    prod, created = Produto.objects.get_or_create(
        codigo=codigo,
        defaults={
            'sku': sku,
            'nome': nome,
            'categoria': categorias.get(cat_nome),
            'unidade_medida': um,
            'peso_kg': peso,
            'estoque_minimo': est_min,
            'estoque_maximo': est_max,
            'custo_unitario': custo,
            'altura_cm': 20,
            'largura_cm': 30,
            'profundidade_cm': 15,
        }
    )
    produtos[codigo] = prod
    if created:
        print(f"  ✅ {nome}")

# ─── 4. Armazém (Ruas, Prateleiras, Posições) ──────────────
print("\n📌 Criando estrutura do armazém...")
ruas_data = ['A', 'B', 'C', 'D']
ruas = {}
for r_codigo in ruas_data:
    rua, created = Rua.objects.get_or_create(
        codigo=r_codigo,
        defaults={'descricao': f'Rua {r_codigo} - Armazenagem'}
    )
    ruas[r_codigo] = rua
    if created:
        print(f"  ✅ Rua {r_codigo}")

    # Criar 3 prateleiras por rua
    for p_num in range(1, 4):
        p_codigo = f'{p_num:02d}'
        prat, _ = Prateleira.objects.get_or_create(
            rua=rua, codigo=p_codigo,
            defaults={'descricao': f'Prateleira {p_codigo}'}
        )
        # Criar 4 posições por prateleira, com 3 níveis
        for nivel in range(1, 4):
            for pos_num in range(1, 5):
                pos_codigo = f'{pos_num:02d}'
                Posicao.objects.get_or_create(
                    prateleira=prat, codigo=pos_codigo, nivel=nivel,
                    defaults={
                        'status': 'livre',
                        'tipo': 'padrao',
                        'capacidade_kg': 500,
                    }
                )

total_posicoes = Posicao.objects.count()
print(f"  📍 Total de posições: {total_posicoes}")

# ─── 5. Estoque (posicionar produtos) ───────────────────────
print("\n📌 Posicionando produtos no estoque...")
posicoes_livres = list(Posicao.objects.filter(status='livre')[:20])
estoque_data = [
    ('PRD001', 0, 45),
    ('PRD002', 1, 28),
    ('PRD003', 2, 350),
    ('PRD004', 3, 120),   # abaixo do mínimo (200)
    ('PRD005', 4, 80),    # abaixo do mínimo (100)
    ('PRD006', 5, 180),
    ('PRD007', 6, 95),
    ('PRD008', 7, 220),
    ('PRD009', 8, 450),
    ('PRD010', 9, 55),
    ('PRD011', 10, 12),   # abaixo do mínimo (15)
    ('PRD012', 11, 150),
    ('PRD013', 12, 300),
    ('PRD014', 13, 25),   # abaixo do mínimo (50)
    ('PRD015', 14, 180),
]
for codigo_prod, pos_idx, qtd in estoque_data:
    prod = produtos[codigo_prod]
    pos = posicoes_livres[pos_idx]
    ep, created = EstoquePosicao.objects.get_or_create(
        produto=prod, posicao=pos,
        defaults={'quantidade': qtd, 'lote': f'LT-2026-{pos_idx+1:03d}'}
    )
    if created:
        pos.status = 'ocupado'
        pos.save()
        # Registrar movimentação de entrada
        Movimentacao.objects.create(
            produto=prod,
            posicao_destino=pos,
            tipo='entrada',
            quantidade=qtd,
            lote=f'LT-2026-{pos_idx+1:03d}',
            documento_ref=f'NF-INICIAL-{pos_idx+1:03d}',
            observacao='Carga inicial do sistema',
            usuario=admin_user,
        )
        print(f"  ✅ {prod.nome}: {qtd} un na posição {pos.endereco_completo}")

# ─── 6. Recebimentos de NF ──────────────────────────────────
print("\n📌 Criando recebimentos de NF...")
nfs_data = [
    ('NF-2026-001', '1', 'Distribuidora TechParts LTDA', '12.345.678/0001-90', date(2026, 8, 10), 'concluido', 15200.00),
    ('NF-2026-002', '1', 'Alimentos Premium SA', '98.765.432/0001-10', date(2026, 8, 12), 'em_conferencia', 8500.00),
    ('NF-2026-003', '1', 'Clean Supply Distribuidora', '55.123.456/0001-77', date(2026, 8, 13), 'rascunho', 3200.00),
    ('NF-2026-004', '2', 'Papelaria Central LTDA', '44.321.654/0001-33', date(2026, 8, 14), 'rascunho', 4800.00),
]
for num, serie, fornecedor, cnpj, data_em, status, valor in nfs_data:
    nf, created = RecebimentoNF.objects.get_or_create(
        numero_nf=num, serie=serie,
        defaults={
            'fornecedor': fornecedor,
            'cnpj_fornecedor': cnpj,
            'data_emissao': data_em,
            'status': status,
            'valor_total': valor,
            'responsavel': supervisor,
        }
    )
    if created:
        print(f"  ✅ {num} - {fornecedor} ({status})")
        # Adicionar itens
        if num == 'NF-2026-001':
            ItemRecebimento.objects.create(
                recebimento=nf, produto=produtos['PRD001'],
                quantidade_nf=20, quantidade_recebida=20,
                custo_unitario=3500, status='conferido',
                lote='LT-NF001-01',
            )
            ItemRecebimento.objects.create(
                recebimento=nf, produto=produtos['PRD002'],
                quantidade_nf=10, quantidade_recebida=10,
                custo_unitario=1800, status='conferido',
                lote='LT-NF001-02',
            )
        elif num == 'NF-2026-002':
            ItemRecebimento.objects.create(
                recebimento=nf, produto=produtos['PRD005'],
                quantidade_nf=100, quantidade_recebida=80,
                custo_unitario=45.90, status='divergente',
                lote='LT-NF002-01',
            )
            ItemRecebimento.objects.create(
                recebimento=nf, produto=produtos['PRD006'],
                quantidade_nf=50, quantidade_recebida=0,
                custo_unitario=18.90, status='pendente',
                lote='LT-NF002-02',
            )

# ─── 7. Pedidos de Expedição ────────────────────────────────
print("\n📌 Criando pedidos de expedição...")
pedidos_data = [
    ('PED-2026-001', 'Mercado Estrela LTDA', '11.222.333/0001-44', 'expedido', 'alta', date(2026, 8, 15)),
    ('PED-2026-002', 'Loja Virtual TechShop', '22.333.444/0001-55', 'em_picking', 'urgente', date(2026, 8, 15)),
    ('PED-2026-003', 'Construtora ABC SA', '33.444.555/0001-66', 'aberto', 'normal', date(2026, 8, 16)),
    ('PED-2026-004', 'Escritório & Cia', '44.555.666/0001-77', 'aberto', 'baixa', date(2026, 8, 18)),
    ('PED-2026-005', 'Auto Center Veloz', '55.666.777/0001-88', 'aguardando_embalagem', 'normal', date(2026, 8, 16)),
]
for numero, cliente, cnpj, status, prioridade, data_prev in pedidos_data:
    ped, created = PedidoExpedicao.objects.get_or_create(
        numero=numero,
        defaults={
            'cliente': cliente,
            'cnpj_cpf_cliente': cnpj,
            'endereco_entrega': f'Rua Exemplo, 123 - São Paulo/SP',
            'status': status,
            'prioridade': prioridade,
            'data_prevista': data_prev,
            'responsavel': supervisor,
        }
    )
    if created:
        print(f"  ✅ {numero} - {cliente} ({status})")
        if numero == 'PED-2026-001':
            ItemPedido.objects.create(
                pedido=ped, produto=produtos['PRD005'],
                quantidade_solicitada=30, quantidade_separada=30,
            )
        elif numero == 'PED-2026-002':
            ItemPedido.objects.create(
                pedido=ped, produto=produtos['PRD001'],
                quantidade_solicitada=5, quantidade_separada=2,
            )
            ItemPedido.objects.create(
                pedido=ped, produto=produtos['PRD015'],
                quantidade_solicitada=10, quantidade_separada=0,
            )
        elif numero == 'PED-2026-003':
            ItemPedido.objects.create(
                pedido=ped, produto=produtos['PRD011'],
                quantidade_solicitada=3, quantidade_separada=0,
            )
            ItemPedido.objects.create(
                pedido=ped, produto=produtos['PRD012'],
                quantidade_solicitada=20, quantidade_separada=0,
            )

# ─── 8. Mais movimentações para gráficos ────────────────────
print("\n📌 Criando movimentações históricas para relatórios...")
import random
for i in range(30):
    dias_atras = random.randint(1, 30)
    prod_key = random.choice(list(produtos.keys()))
    prod = produtos[prod_key]
    tipo = random.choice(['entrada', 'saida', 'transferencia'])
    qtd = random.randint(5, 100)
    pos = random.choice(posicoes_livres[:15])
    mov = Movimentacao(
        produto=prod,
        tipo=tipo,
        quantidade=qtd,
        lote=f'LT-HIST-{i+1:03d}',
        documento_ref=f'DOC-HIST-{i+1:03d}',
        observacao=f'Movimentação histórica #{i+1}',
        usuario=random.choice([admin_user, supervisor, operador]),
    )
    if tipo == 'entrada':
        mov.posicao_destino = pos
    elif tipo == 'saida':
        mov.posicao_origem = pos
    else:
        mov.posicao_origem = pos
        mov.posicao_destino = random.choice(posicoes_livres[15:20]) if len(posicoes_livres) > 15 else pos
    mov.save()
    # Ajustar data criada
    mov.created_at = timezone.now() - timedelta(days=dias_atras, hours=random.randint(0, 12))
    Movimentacao.objects.filter(pk=mov.pk).update(created_at=mov.created_at)

print(f"  ✅ {Movimentacao.objects.count()} movimentações totais")

print("\n" + "=" * 60)
print("  ✅ SEED CONCLUÍDO COM SUCESSO!")
print("=" * 60)
print(f"\n  📊 Resumo:")
print(f"     Usuários:      {CustomUser.objects.count()}")
print(f"     Categorias:    {Categoria.objects.count()}")
print(f"     Produtos:      {Produto.objects.count()}")
print(f"     Ruas:          {Rua.objects.count()}")
print(f"     Posições:      {Posicao.objects.count()}")
print(f"     Estoque:       {EstoquePosicao.objects.count()}")
print(f"     Movimentações: {Movimentacao.objects.count()}")
print(f"     NFs:           {RecebimentoNF.objects.count()}")
print(f"     Pedidos:       {PedidoExpedicao.objects.count()}")
print(f"\n  🔑 Login:")
print(f"     admin / admin123")
print(f"     supervisor / sup123")
print(f"     operador / op123")
print()
