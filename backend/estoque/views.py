from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from .models import EstoquePosicao, Movimentacao, InventarioContagem, ItemInventario
from .serializers import (
    EstoquePosicaoSerializer, MovimentacaoSerializer,
    InventarioSerializer, ItemInventarioSerializer,
)


class EstoquePosicaoViewSet(viewsets.ModelViewSet):
    queryset = EstoquePosicao.objects.select_related(
        'produto', 'posicao__prateleira__rua'
    ).all()
    serializer_class = EstoquePosicaoSerializer
    filterset_fields = ['produto', 'posicao']
    search_fields = ['produto__nome', 'produto__codigo', 'posicao__codigo']

    @action(detail=False, methods=['get'], url_path='saldo-por-produto')
    def saldo_por_produto(self, request):
        """Retorna o saldo total agrupado por produto."""
        from django.db.models import Sum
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

    @action(detail=False, methods=['get'], url_path='alertas')
    def alertas(self, request):
        """Produtos com estoque abaixo do mínimo."""
        from django.db.models import Sum, F
        alertas = (
            EstoquePosicao.objects
            .values('produto__id', 'produto__codigo', 'produto__nome', 'produto__estoque_minimo')
            .annotate(total=Sum('quantidade'))
            .filter(total__lt=F('produto__estoque_minimo'))
            .filter(produto__estoque_minimo__gt=0)
        )
        return Response(list(alertas))


class MovimentacaoViewSet(viewsets.ModelViewSet):
    queryset = Movimentacao.objects.select_related(
        'produto', 'posicao_origem', 'posicao_destino', 'usuario'
    ).all()
    serializer_class = MovimentacaoSerializer
    filterset_fields = ['produto', 'tipo', 'posicao_origem', 'posicao_destino']
    search_fields = ['produto__nome', 'documento_ref']
    ordering_fields = ['created_at']
    ordering = ['-created_at']

    def perform_create(self, serializer):
        serializer.save(usuario=self.request.user)


class InventarioViewSet(viewsets.ModelViewSet):
    queryset = InventarioContagem.objects.prefetch_related(
        'itens__produto', 'itens__posicao'
    ).all()
    serializer_class = InventarioSerializer
    filterset_fields = ['status']

    def perform_create(self, serializer):
        serializer.save(responsavel=self.request.user)

    @action(detail=True, methods=['post'], url_path='concluir')
    def concluir(self, request, pk=None):
        inventario = self.get_object()
        if inventario.status != InventarioContagem.Status.EM_ANDAMENTO:
            return Response(
                {'detail': 'Apenas inventários em andamento podem ser concluídos.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        # Aplica os ajustes no estoque
        for item in inventario.itens.filter(quantidade_contada__isnull=False):
            divergencia = item.quantidade_contada - item.quantidade_sistema
            item.divergencia = divergencia
            item.save()
            if divergencia != 0:
                tipo = (Movimentacao.Tipo.AJUSTE_POSITIVO
                        if divergencia > 0 else Movimentacao.Tipo.AJUSTE_NEGATIVO)
                Movimentacao.objects.create(
                    produto=item.produto,
                    posicao_destino=item.posicao if divergencia > 0 else None,
                    posicao_origem=item.posicao if divergencia < 0 else None,
                    tipo=tipo,
                    quantidade=abs(divergencia),
                    documento_ref=f'Inventário #{inventario.id}',
                    usuario=request.user,
                )
                # Atualiza estoque
                ep, _ = EstoquePosicao.objects.get_or_create(
                    produto=item.produto,
                    posicao=item.posicao,
                    defaults={'quantidade': 0},
                )
                ep.quantidade = item.quantidade_contada
                ep.save()

        inventario.status = InventarioContagem.Status.CONCLUIDO
        inventario.data_conclusao = timezone.now()
        inventario.save()
        return Response({'detail': 'Inventário concluído com sucesso.'})
