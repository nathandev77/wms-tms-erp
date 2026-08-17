from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import RuaViewSet, PrateleiraViewSet, PosicaoViewSet

router = DefaultRouter()
router.register(r'ruas', RuaViewSet, basename='rua')
router.register(r'prateleiras', PrateleiraViewSet, basename='prateleira')
router.register(r'posicoes', PosicaoViewSet, basename='posicao')

urlpatterns = [path('', include(router.urls))]
