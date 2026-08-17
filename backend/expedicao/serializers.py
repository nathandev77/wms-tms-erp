from rest_framework import serializers
from .models import PedidoExpedicao, ItemPedido, TarefaPicking


class ItemPedidoSerializer(serializers.ModelSerializer):
    produto_nome = serializers.CharField(source='produto.nome', read_only=True)
    produto_codigo = serializers.CharField(source='produto.codigo', read_only=True)
    posicao_endereco = serializers.CharField(
        source='posicao.endereco_completo', read_only=True
    )

    class Meta:
        model = ItemPedido
        fields = [
            'id', 'pedido', 'produto', 'produto_nome', 'produto_codigo',
            'posicao', 'posicao_endereco',
            'quantidade_solicitada', 'quantidade_separada',
        ]
        read_only_fields = ['id']


class TarefaPickingSerializer(serializers.ModelSerializer):
    operador_nome = serializers.CharField(source='operador.get_full_name', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = TarefaPicking
        fields = [
            'id', 'pedido', 'operador', 'operador_nome',
            'status', 'status_display',
            'iniciado_em', 'concluido_em',
        ]
        read_only_fields = ['id', 'iniciado_em', 'concluido_em']


class PedidoExpedicaoSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    prioridade_display = serializers.CharField(source='get_prioridade_display', read_only=True)
    responsavel_nome = serializers.CharField(source='responsavel.get_full_name', read_only=True)
    itens = ItemPedidoSerializer(many=True, read_only=True)
    tarefa_picking = TarefaPickingSerializer(read_only=True)
    total_itens = serializers.IntegerField(source='itens.count', read_only=True)

    class Meta:
        model = PedidoExpedicao
        fields = [
            'id', 'numero', 'cliente', 'cnpj_cpf_cliente', 'endereco_entrega',
            'status', 'status_display', 'prioridade', 'prioridade_display',
            'data_pedido', 'data_prevista', 'data_expedicao',
            'responsavel', 'responsavel_nome',
            'observacao', 'total_itens', 'itens', 'tarefa_picking',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'data_pedido', 'data_expedicao', 'created_at', 'updated_at']


class PedidoListSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    prioridade_display = serializers.CharField(source='get_prioridade_display', read_only=True)
    total_itens = serializers.IntegerField(source='itens.count', read_only=True)

    class Meta:
        model = PedidoExpedicao
        fields = [
            'id', 'numero', 'cliente', 'status', 'status_display',
            'prioridade', 'prioridade_display',
            'data_pedido', 'data_prevista', 'total_itens',
        ]
