from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Rua, Prateleira, Posicao
from .serializers import (
    RuaSerializer, RuaListSerializer,
    PrateleiraSerializer, PosicaoSerializer,
)


class RuaViewSet(viewsets.ModelViewSet):
    queryset = Rua.objects.prefetch_related(
        'prateleiras__posicoes__estoques__produto'
    ).all()
    filterset_fields = ['ativo']
    search_fields = ['codigo', 'descricao']

    def get_serializer_class(self):
        if self.action == 'list':
            return RuaListSerializer
        return RuaSerializer

    @action(detail=False, methods=['get'], url_path='mapa')
    def mapa(self, request):
        """Retorna o mapa completo do armazém para visualização."""
        ruas = Rua.objects.filter(ativo=True).prefetch_related(
            'prateleiras__posicoes__estoques__produto'
        )
        serializer = RuaSerializer(ruas, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'], url_path='resumo')
    def resumo(self, request):
        """Resumo de ocupação do armazém."""
        total = Posicao.objects.filter(ativo=True).count()
        livre = Posicao.objects.filter(ativo=True, status='livre').count()
        ocupado = Posicao.objects.filter(ativo=True, status='ocupado').count()
        bloqueado = Posicao.objects.filter(ativo=True, status='bloqueado').count()
        return Response({
            'total': total,
            'livre': livre,
            'ocupado': ocupado,
            'bloqueado': bloqueado,
            'percentual_ocupacao': round((ocupado / total * 100), 1) if total else 0,
        })


class PrateleiraViewSet(viewsets.ModelViewSet):
    queryset = Prateleira.objects.select_related('rua').prefetch_related('posicoes').all()
    serializer_class = PrateleiraSerializer
    filterset_fields = ['rua', 'ativo']
    search_fields = ['codigo', 'rua__codigo']


class PosicaoViewSet(viewsets.ModelViewSet):
    queryset = Posicao.objects.select_related(
        'prateleira__rua'
    ).prefetch_related('estoques__produto').all()
    serializer_class = PosicaoSerializer
    filterset_fields = ['prateleira', 'status', 'tipo', 'ativo']
    search_fields = ['codigo', 'prateleira__codigo', 'prateleira__rua__codigo']

    @action(detail=False, methods=['get'], url_path='livres')
    def livres(self, request):
        posicoes = self.get_queryset().filter(status='livre', ativo=True)
        serializer = PosicaoSerializer(posicoes, many=True)
        return Response(serializer.data)
