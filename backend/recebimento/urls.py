from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import RecebimentoNFViewSet, ItemRecebimentoViewSet

router = DefaultRouter()
router.register(r'nf', RecebimentoNFViewSet, basename='recebimento-nf')
router.register(r'itens', ItemRecebimentoViewSet, basename='item-recebimento')

urlpatterns = [path('', include(router.urls))]
