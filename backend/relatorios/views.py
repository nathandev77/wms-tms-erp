from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.db.models import Sum, Count, Q
from django.utils import timezone
from datetime import timedelta


@api_view(['GET'])
def dashboard_kpis(request):
    """KPIs principais para o dashboard."""
    from produtos.models import Produto
    from armazem.models import Posicao
    from estoque.models import EstoquePosicao, Movimentacao
    from recebimento.models import RecebimentoNF
    from expedicao.models import PedidoExpedicao

    hoje = timezone.now().date()
    inicio_semana = hoje - timedelta(days=7)

    # Posições do armazém
    total_posicoes = Posicao.objects.filter(ativo=True).count()
    posicoes_livres = Posicao.objects.filter(ativo=True, status='livre').count()
    posicoes_ocupadas = Posicao.objects.filter(ativo=True, status='ocupado').count()

    # Produtos
    total_produtos = Produto.objects.filter(ativo=True).count()
    produtos_estoque_baixo = (
        EstoquePosicao.objects
        .values('produto')
        .annotate(total=Sum('quantidade'))
        .filter(total__lt=Sum('produto__estoque_minimo'), produto__estoque_minimo__gt=0)
        .count()
    )

    # Movimentações hoje
    entradas_hoje = Movimentacao.objects.filter(
        tipo='entrada', created_at__date=hoje
    ).count()
    saidas_hoje = Movimentacao.objects.filter(
        tipo='saida', created_at__date=hoje
    ).count()

    # Recebimentos
    recebimentos_pendentes = RecebimentoNF.objects.filter(
        status__in=['rascunho', 'em_conferencia']
    ).count()

    # Pedidos
    pedidos_abertos = PedidoExpedicao.objects.filter(
        status__in=['aberto', 'em_picking', 'aguardando_embalagem', 'embalado']
    ).count()
    pedidos_urgentes = PedidoExpedicao.objects.filter(
        status='aberto', prioridade='urgente'
    ).count()

    return Response({
        'armazem': {
            'total_posicoes': total_posicoes,
            'posicoes_livres': posicoes_livres,
            'posicoes_ocupadas': posicoes_ocupadas,
            'percentual_ocupacao': round(
                (posicoes_ocupadas / total_posicoes * 100), 1
            ) if total_posicoes else 0,
        },
        'produtos': {
            'total': total_produtos,
            'estoque_baixo': produtos_estoque_baixo,
        },
        'movimentacoes': {
            'entradas_hoje': entradas_hoje,
            'saidas_hoje': saidas_hoje,
        },
        'recebimentos': {
            'pendentes': recebimentos_pendentes,
        },
        'pedidos': {
            'abertos': pedidos_abertos,
            'urgentes': pedidos_urgentes,
        },
    })


@api_view(['GET'])
def movimentacoes_por_periodo(request):
    """Movimentações agrupadas por dia para gráfico."""
    from estoque.models import Movimentacao
    from django.db.models.functions import TruncDate

    dias = int(request.query_params.get('dias', 30))
    inicio = timezone.now() - timedelta(days=dias)

    movs = (
        Movimentacao.objects
        .filter(created_at__gte=inicio, tipo__in=['entrada', 'saida'])
        .annotate(data=TruncDate('created_at'))
        .values('data', 'tipo')
        .annotate(total=Count('id'))
        .order_by('data')
    )
    return Response(list(movs))


@api_view(['GET'])
def posicao_estoque_atual(request):
    """Posição de estoque atual por produto."""
    from estoque.models import EstoquePosicao

    saldos = (
        EstoquePosicao.objects
        .values(
            'produto__id', 'produto__codigo', 'produto__nome',
            'produto__estoque_minimo', 'produto__unidade_medida',
        )
        .annotate(quantidade_total=Sum('quantidade'))
        .order_by('produto__nome')
    )
    return Response(list(saldos))


@api_view(['GET'])
def pedidos_por_status(request):
    """Contagem de pedidos agrupados por status."""
    from expedicao.models import PedidoExpedicao

    resultado = (
        PedidoExpedicao.objects
        .values('status')
        .annotate(total=Count('id'))
        .order_by('status')
    )
    return Response(list(resultado))
