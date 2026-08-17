from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter
from .models import Produto, Categoria
from .serializers import ProdutoSerializer, ProdutoListSerializer, CategoriaSerializer


class CategoriaViewSet(viewsets.ModelViewSet):
    queryset = Categoria.objects.all()
    serializer_class = CategoriaSerializer
    search_fields = ['nome']
    filterset_fields = ['ativo']


class ProdutoViewSet(viewsets.ModelViewSet):
    queryset = Produto.objects.select_related('categoria').prefetch_related('estoques').all()
    filterset_fields = ['categoria', 'unidade_medida', 'ativo']
    search_fields = ['codigo', 'sku', 'nome']
    ordering_fields = ['nome', 'codigo', 'created_at']
    ordering = ['nome']

    def get_serializer_class(self):
        if self.action == 'list':
            return ProdutoListSerializer
        return ProdutoSerializer

    @action(detail=False, methods=['get'], url_path='estoque-baixo')
    def estoque_baixo(self, request):
        """Produtos com estoque abaixo do mínimo."""
        from django.db.models import Sum, F, Value, IntegerField
        from django.db.models.functions import Coalesce

        produtos = (
            Produto.objects
            .filter(ativo=True, estoque_minimo__gt=0)
            .annotate(
                estoque_atual=Coalesce(
                    Sum('estoques__quantidade'), Value(0), output_field=IntegerField()
                )
            )
            .filter(estoque_atual__lt=F('estoque_minimo'))
        )
        serializer = ProdutoListSerializer(produtos, many=True)
        return Response(serializer.data)
