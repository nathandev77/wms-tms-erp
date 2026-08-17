from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PedidoExpedicaoViewSet, ItemPedidoViewSet, TarefaPickingViewSet

router = DefaultRouter()
router.register(r'pedidos', PedidoExpedicaoViewSet, basename='pedido-expedicao')
router.register(r'itens', ItemPedidoViewSet, basename='item-pedido')
router.register(r'picking', TarefaPickingViewSet, basename='tarefa-picking')

urlpatterns = [path('', include(router.urls))]
