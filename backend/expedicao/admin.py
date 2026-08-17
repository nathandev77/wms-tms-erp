from django.contrib import admin
from .models import PedidoExpedicao, ItemPedido, TarefaPicking


class ItemPedidoInline(admin.TabularInline):
    model = ItemPedido
    extra = 0


@admin.register(PedidoExpedicao)
class PedidoAdmin(admin.ModelAdmin):
    list_display = ['numero', 'cliente', 'status', 'prioridade', 'data_pedido']
    list_filter = ['status', 'prioridade']
    search_fields = ['numero', 'cliente']
    inlines = [ItemPedidoInline]
    readonly_fields = ['data_pedido', 'data_expedicao', 'created_at', 'updated_at']


@admin.register(TarefaPicking)
class TarefaPickingAdmin(admin.ModelAdmin):
    list_display = ['pedido', 'operador', 'status', 'iniciado_em', 'concluido_em']
    list_filter = ['status']
