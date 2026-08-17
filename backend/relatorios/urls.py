from django.urls import path
from . import views

urlpatterns = [
    path('dashboard/', views.dashboard_kpis, name='dashboard-kpis'),
    path('movimentacoes/', views.movimentacoes_por_periodo, name='movimentacoes-periodo'),
    path('posicao-estoque/', views.posicao_estoque_atual, name='posicao-estoque'),
    path('pedidos-status/', views.pedidos_por_status, name='pedidos-status'),
]
