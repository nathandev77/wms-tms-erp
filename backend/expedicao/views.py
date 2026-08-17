from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db import transaction
from django.utils import timezone
from .models import PedidoExpedicao, ItemPedido, TarefaPicking
from .serializers import (
    PedidoExpedicaoSerializer, PedidoListSerializer,
    ItemPedidoSerializer, TarefaPickingSerializer,
)
from estoque.models import EstoquePosicao, Movimentacao


class PedidoExpedicaoViewSet(viewsets.ModelViewSet):
    queryset = PedidoExpedicao.objects.prefetch_related(
        'itens__produto', 'itens__posicao', 'tarefa_picking'
    ).all()
    filterset_fields = ['status', 'prioridade']
    search_fields = ['numero', 'cliente', 'cnpj_cpf_cliente']
    ordering_fields = ['data_pedido', 'data_prevista', 'prioridade']
    ordering = ['-data_pedido']

    def get_serializer_class(self):
        if self.action == 'list':
            return PedidoListSerializer
        return PedidoExpedicaoSerializer

    def perform_create(self, serializer):
        serializer.save(responsavel=self.request.user)

    @action(detail=True, methods=['post'], url_path='iniciar-picking')
    def iniciar_picking(self, request, pk=None):
        pedido = self.get_object()
        if pedido.status != PedidoExpedicao.Status.ABERTO:
            return Response(
                {'detail': 'Apenas pedidos abertos podem iniciar picking.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        tarefa, _ = TarefaPicking.objects.get_or_create(pedido=pedido)
        tarefa.operador = request.user
        tarefa.status = TarefaPicking.Status.EM_ANDAMENTO
        tarefa.iniciado_em = timezone.now()
        tarefa.save()
        pedido.status = PedidoExpedicao.Status.EM_PICKING
        pedido.save()
        return Response({'detail': 'Picking iniciado.', 'tarefa_id': tarefa.id})

    @action(detail=True, methods=['post'], url_path='concluir-picking')
    def concluir_picking(self, request, pk=None):
        pedido = self.get_object()
        if pedido.status != PedidoExpedicao.Status.EM_PICKING:
            return Response(
                {'detail': 'Pedido não está em picking.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        with transaction.atomic():
            for item in pedido.itens.all():
                if item.quantidade_separada > 0 and item.posicao:
                    try:
                        ep = EstoquePosicao.objects.get(produto=item.produto, posicao=item.posicao)
                        ep.quantidade -= item.quantidade_separada
                        ep.save()
                        if ep.quantidade == 0:
                            item.posicao.status = 'livre'
                            item.posicao.save()
                    except EstoquePosicao.DoesNotExist:
                        pass
                    Movimentacao.objects.create(
                        produto=item.produto,
                        posicao_origem=item.posicao,
                        tipo=Movimentacao.Tipo.SAIDA,
                        quantidade=item.quantidade_separada,
                        documento_ref=f'Pedido {pedido.numero}',
                        usuario=request.user,
                    )

            tarefa, _ = TarefaPicking.objects.get_or_create(
                pedido=pedido,
                defaults={
                    'operador': request.user,
                    'status': TarefaPicking.Status.EM_ANDAMENTO,
                    'iniciado_em': timezone.now(),
                }
            )
            tarefa.status = TarefaPicking.Status.CONCLUIDA
            tarefa.concluido_em = timezone.now()
            tarefa.save()
            pedido.status = PedidoExpedicao.Status.AGUARDANDO_EMBALAGEM
            pedido.save()

        return Response({'detail': 'Picking concluído. Aguardando embalagem.'})

    @action(detail=True, methods=['post'], url_path='expedir')
    def expedir(self, request, pk=None):
        pedido = self.get_object()
        if pedido.status not in [
            PedidoExpedicao.Status.AGUARDANDO_EMBALAGEM,
            PedidoExpedicao.Status.EMBALADO,
        ]:
            return Response(
                {'detail': 'Pedido não está pronto para expedição.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        pedido.status = PedidoExpedicao.Status.EXPEDIDO
        pedido.data_expedicao = timezone.now()
        pedido.save()
        return Response({'detail': 'Pedido expedido com sucesso.'})


class ItemPedidoViewSet(viewsets.ModelViewSet):
    queryset = ItemPedido.objects.select_related('pedido', 'produto', 'posicao').all()
    serializer_class = ItemPedidoSerializer
    filterset_fields = ['pedido', 'produto']


class TarefaPickingViewSet(viewsets.ModelViewSet):
    queryset = TarefaPicking.objects.select_related('pedido', 'operador').all()
    serializer_class = TarefaPickingSerializer
    filterset_fields = ['status', 'operador']
