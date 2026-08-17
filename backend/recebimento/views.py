from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db import transaction
from .models import RecebimentoNF, ItemRecebimento
from .serializers import (
    RecebimentoNFSerializer, RecebimentoListSerializer, ItemRecebimentoSerializer
)
from estoque.models import EstoquePosicao, Movimentacao


class RecebimentoNFViewSet(viewsets.ModelViewSet):
    queryset = RecebimentoNF.objects.prefetch_related('itens__produto', 'itens__posicao').all()
    filterset_fields = ['status', 'fornecedor']
    search_fields = ['numero_nf', 'fornecedor', 'cnpj_fornecedor']
    ordering = ['-created_at']

    def get_serializer_class(self):
        if self.action == 'list':
            return RecebimentoListSerializer
        return RecebimentoNFSerializer

    def perform_create(self, serializer):
        serializer.save(responsavel=self.request.user)

    @action(detail=True, methods=['post'], url_path='concluir')
    def concluir(self, request, pk=None):
        recebimento = self.get_object()
        if recebimento.status not in [RecebimentoNF.Status.RASCUNHO, RecebimentoNF.Status.EM_CONFERENCIA]:
            return Response(
                {'detail': 'Este recebimento não pode ser concluído.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        with transaction.atomic():
            for item in recebimento.itens.filter(quantidade_recebida__gt=0):
                if not item.posicao:
                    return Response(
                        {'detail': f'Produto "{item.produto.nome}" sem posição definida.'},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                # Atualiza/cria estoque
                ep, _ = EstoquePosicao.objects.get_or_create(
                    produto=item.produto,
                    posicao=item.posicao,
                    lote=item.lote,
                    defaults={'quantidade': 0},
                )
                ep.quantidade += item.quantidade_recebida
                ep.validade = item.validade
                ep.save()

                # Atualiza status da posição
                item.posicao.status = 'ocupado'
                item.posicao.save()

                # Registra movimentação
                Movimentacao.objects.create(
                    produto=item.produto,
                    posicao_destino=item.posicao,
                    tipo=Movimentacao.Tipo.ENTRADA,
                    quantidade=item.quantidade_recebida,
                    lote=item.lote,
                    documento_ref=f'NF {recebimento.numero_nf}',
                    usuario=request.user,
                )
                item.status = ItemRecebimento.Status.CONFERIDO
                item.save()

            recebimento.status = RecebimentoNF.Status.CONCLUIDO
            recebimento.save()

        return Response({'detail': 'Recebimento concluído com sucesso.'})

    @action(detail=True, methods=['post'], url_path='cancelar')
    def cancelar(self, request, pk=None):
        recebimento = self.get_object()
        if recebimento.status == RecebimentoNF.Status.CONCLUIDO:
            return Response(
                {'detail': 'Recebimentos concluídos não podem ser cancelados.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        recebimento.status = RecebimentoNF.Status.CANCELADO
        recebimento.save()
        return Response({'detail': 'Recebimento cancelado.'})


class ItemRecebimentoViewSet(viewsets.ModelViewSet):
    queryset = ItemRecebimento.objects.select_related(
        'recebimento', 'produto', 'posicao'
    ).all()
    serializer_class = ItemRecebimentoSerializer
    filterset_fields = ['recebimento', 'produto', 'status']
