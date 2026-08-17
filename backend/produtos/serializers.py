from rest_framework import serializers
from .models import Produto, Categoria


class CategoriaSerializer(serializers.ModelSerializer):
    total_produtos = serializers.IntegerField(
        source='produtos.count', read_only=True
    )

    class Meta:
        model = Categoria
        fields = ['id', 'nome', 'descricao', 'ativo', 'total_produtos', 'created_at']
        read_only_fields = ['id', 'created_at']


class ProdutoSerializer(serializers.ModelSerializer):
    categoria_nome = serializers.CharField(source='categoria.nome', read_only=True)
    unidade_medida_display = serializers.CharField(
        source='get_unidade_medida_display', read_only=True
    )
    volume_m3 = serializers.FloatField(read_only=True)
    estoque_atual = serializers.SerializerMethodField()

    class Meta:
        model = Produto
        fields = [
            'id', 'codigo', 'sku', 'nome', 'descricao',
            'categoria', 'categoria_nome',
            'unidade_medida', 'unidade_medida_display',
            'peso_kg', 'altura_cm', 'largura_cm', 'profundidade_cm', 'volume_m3',
            'estoque_minimo', 'estoque_maximo', 'estoque_atual',
            'custo_unitario', 'imagem', 'ativo',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_estoque_atual(self, obj):
        total = obj.estoques.aggregate(
            total=__import__('django.db.models', fromlist=['Sum']).Sum('quantidade')
        )['total']
        return total or 0


class ProdutoListSerializer(serializers.ModelSerializer):
    categoria_nome = serializers.CharField(source='categoria.nome', read_only=True)
    estoque_atual = serializers.SerializerMethodField()

    class Meta:
        model = Produto
        fields = [
            'id', 'codigo', 'sku', 'nome', 'categoria_nome',
            'unidade_medida', 'estoque_minimo', 'estoque_atual', 'ativo',
        ]

    def get_estoque_atual(self, obj):
        from django.db.models import Sum
        total = obj.estoques.aggregate(total=Sum('quantidade'))['total']
        return total or 0
