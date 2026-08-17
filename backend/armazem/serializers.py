from rest_framework import serializers
from .models import Rua, Prateleira, Posicao


class PosicaoSerializer(serializers.ModelSerializer):
    endereco_completo = serializers.CharField(read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    tipo_display = serializers.CharField(source='get_tipo_display', read_only=True)
    produto_alocado = serializers.SerializerMethodField()

    class Meta:
        model = Posicao
        fields = [
            'id', 'prateleira', 'codigo', 'nivel', 'status', 'status_display',
            'tipo', 'tipo_display', 'capacidade_kg', 'endereco_completo',
            'produto_alocado', 'ativo', 'observacao', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_produto_alocado(self, obj):
        estoque = obj.estoques.select_related('produto').first()
        if estoque:
            return {
                'id': estoque.produto.id,
                'codigo': estoque.produto.codigo,
                'nome': estoque.produto.nome,
                'quantidade': estoque.quantidade,
            }
        return None


class PrateleiraSerializer(serializers.ModelSerializer):
    posicoes = PosicaoSerializer(many=True, read_only=True)
    total_posicoes = serializers.IntegerField(source='posicoes.count', read_only=True)
    posicoes_livres = serializers.SerializerMethodField()

    class Meta:
        model = Prateleira
        fields = [
            'id', 'rua', 'codigo', 'descricao', 'ativo',
            'total_posicoes', 'posicoes_livres', 'posicoes',
        ]
        read_only_fields = ['id']

    def get_posicoes_livres(self, obj):
        return obj.posicoes.filter(status='livre').count()


class RuaSerializer(serializers.ModelSerializer):
    prateleiras = PrateleiraSerializer(many=True, read_only=True)
    total_posicoes = serializers.SerializerMethodField()
    posicoes_livres = serializers.SerializerMethodField()

    class Meta:
        model = Rua
        fields = [
            'id', 'codigo', 'descricao', 'ativo', 'created_at',
            'total_posicoes', 'posicoes_livres', 'prateleiras',
        ]
        read_only_fields = ['id', 'created_at']

    def get_total_posicoes(self, obj):
        return Posicao.objects.filter(prateleira__rua=obj).count()

    def get_posicoes_livres(self, obj):
        return Posicao.objects.filter(prateleira__rua=obj, status='livre').count()


class RuaListSerializer(serializers.ModelSerializer):
    total_posicoes = serializers.SerializerMethodField()
    posicoes_livres = serializers.SerializerMethodField()

    class Meta:
        model = Rua
        fields = ['id', 'codigo', 'descricao', 'ativo', 'total_posicoes', 'posicoes_livres']

    def get_total_posicoes(self, obj):
        return Posicao.objects.filter(prateleira__rua=obj).count()

    def get_posicoes_livres(self, obj):
        return Posicao.objects.filter(prateleira__rua=obj, status='livre').count()
