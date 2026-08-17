from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import EstoquePosicaoViewSet, MovimentacaoViewSet, InventarioViewSet

router = DefaultRouter()
router.register(r'posicoes', EstoquePosicaoViewSet, basename='estoque-posicao')
router.register(r'movimentacoes', MovimentacaoViewSet, basename='movimentacao')
router.register(r'inventarios', InventarioViewSet, basename='inventario')

urlpatterns = [path('', include(router.urls))]
