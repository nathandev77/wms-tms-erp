from django.contrib import admin
from .models import EstoquePosicao, Movimentacao, InventarioContagem, ItemInventario


@admin.register(EstoquePosicao)
class EstoquePosicaoAdmin(admin.ModelAdmin):
    list_display = ['produto', 'posicao', 'quantidade', 'lote', 'validade', 'updated_at']
    list_filter = ['produto__categoria']
    search_fields = ['produto__nome', 'produto__codigo', 'posicao__codigo']


@admin.register(Movimentacao)
class MovimentacaoAdmin(admin.ModelAdmin):
    list_display = ['tipo', 'produto', 'quantidade', 'documento_ref', 'usuario', 'created_at']
    list_filter = ['tipo']
    search_fields = ['produto__nome', 'documento_ref']
    readonly_fields = ['created_at']


class ItemInventarioInline(admin.TabularInline):
    model = ItemInventario
    extra = 0


@admin.register(InventarioContagem)
class InventarioAdmin(admin.ModelAdmin):
    list_display = ['id', 'descricao', 'status', 'responsavel', 'data_inicio']
    list_filter = ['status']
    inlines = [ItemInventarioInline]
