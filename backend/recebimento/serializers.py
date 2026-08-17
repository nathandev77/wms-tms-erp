from rest_framework import serializers
from .models import RecebimentoNF, ItemRecebimento


class ItemRecebimentoSerializer(serializers.ModelSerializer):
    produto_nome = serializers.CharField(source='produto.nome', read_only=True)
    produto_codigo = serializers.CharField(source='produto.codigo', read_only=True)
    posicao_endereco = serializers.CharField(
        source='posicao.endereco_completo', read_only=True
    )
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = ItemRecebimento
        fields = [
            'id', 'recebimento',
            'produto', 'produto_nome', 'produto_codigo',
            'posicao', 'posicao_endereco',
            'quantidade_nf', 'quantidade_recebida',
            'lote', 'validade', 'custo_unitario',
            'status', 'status_display',
        ]
        read_only_fields = ['id']


class RecebimentoNFSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    responsavel_nome = serializers.CharField(source='responsavel.get_full_name', read_only=True)
    itens = ItemRecebimentoSerializer(many=True, read_only=True)
    total_itens = serializers.IntegerField(source='itens.count', read_only=True)

    class Meta:
        model = RecebimentoNF
        fields = [
            'id', 'numero_nf', 'serie', 'fornecedor', 'cnpj_fornecedor',
            'data_emissao', 'data_recebimento',
            'status', 'status_display',
            'observacao', 'valor_total',
            'responsavel', 'responsavel_nome',
            'total_itens', 'itens',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'data_recebimento', 'created_at', 'updated_at']


class RecebimentoListSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    total_itens = serializers.IntegerField(source='itens.count', read_only=True)

    class Meta:
        model = RecebimentoNF
        fields = [
            'id', 'numero_nf', 'fornecedor', 'data_emissao',
            'data_recebimento', 'status', 'status_display',
            'valor_total', 'total_itens',
        ]
