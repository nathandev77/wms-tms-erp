from rest_framework import serializers
from .models import EstoquePosicao, Movimentacao, InventarioContagem, ItemInventario


class EstoquePosicaoSerializer(serializers.ModelSerializer):
    produto_nome = serializers.CharField(source='produto.nome', read_only=True)
    produto_codigo = serializers.CharField(source='produto.codigo', read_only=True)
    produto_sku = serializers.CharField(source='produto.sku', read_only=True)
    posicao_endereco = serializers.CharField(source='posicao.endereco_completo', read_only=True)
    estoque_minimo = serializers.IntegerField(source='produto.estoque_minimo', read_only=True)
    abaixo_minimo = serializers.SerializerMethodField()

    class Meta:
        model = EstoquePosicao
        fields = [
            'id', 'produto', 'produto_nome', 'produto_codigo', 'produto_sku',
            'posicao', 'posicao_endereco',
            'quantidade', 'lote', 'validade',
            'estoque_minimo', 'abaixo_minimo', 'updated_at',
        ]
        read_only_fields = ['id', 'updated_at']

    def get_abaixo_minimo(self, obj):
        return obj.quantidade < obj.produto.estoque_minimo


class MovimentacaoSerializer(serializers.ModelSerializer):
    tipo_display = serializers.CharField(source='get_tipo_display', read_only=True)
    produto_nome = serializers.CharField(source='produto.nome', read_only=True)
    posicao_origem_end = serializers.CharField(
        source='posicao_origem.endereco_completo', read_only=True
    )
    posicao_destino_end = serializers.CharField(
        source='posicao_destino.endereco_completo', read_only=True
    )
    usuario_nome = serializers.CharField(source='usuario.get_full_name', read_only=True)

    class Meta:
        model = Movimentacao
        fields = [
            'id', 'produto', 'produto_nome',
            'posicao_origem', 'posicao_origem_end',
            'posicao_destino', 'posicao_destino_end',
            'tipo', 'tipo_display', 'quantidade', 'lote',
            'documento_ref', 'observacao',
            'usuario', 'usuario_nome', 'created_at',
        ]
        read_only_fields = ['id', 'usuario', 'created_at']


class ItemInventarioSerializer(serializers.ModelSerializer):
    produto_nome = serializers.CharField(source='produto.nome', read_only=True)
    posicao_endereco = serializers.CharField(source='posicao.endereco_completo', read_only=True)

    class Meta:
        model = ItemInventario
        fields = [
            'id', 'inventario', 'posicao', 'posicao_endereco',
            'produto', 'produto_nome',
            'quantidade_sistema', 'quantidade_contada', 'divergencia',
            'contado_por', 'contado_em',
        ]
        read_only_fields = ['id', 'quantidade_sistema', 'divergencia']


class InventarioSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    responsavel_nome = serializers.CharField(source='responsavel.get_full_name', read_only=True)
    itens = ItemInventarioSerializer(many=True, read_only=True)
    total_itens = serializers.IntegerField(source='itens.count', read_only=True)
    itens_contados = serializers.SerializerMethodField()

    class Meta:
        model = InventarioContagem
        fields = [
            'id', 'descricao', 'status', 'status_display',
            'responsavel', 'responsavel_nome',
            'data_inicio', 'data_conclusao',
            'total_itens', 'itens_contados', 'itens',
        ]
        read_only_fields = ['id', 'data_inicio', 'data_conclusao']

    def get_itens_contados(self, obj):
        return obj.itens.filter(quantidade_contada__isnull=False).count()
