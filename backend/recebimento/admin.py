from django.contrib import admin
from .models import RecebimentoNF, ItemRecebimento


class ItemRecebimentoInline(admin.TabularInline):
    model = ItemRecebimento
    extra = 0


@admin.register(RecebimentoNF)
class RecebimentoAdmin(admin.ModelAdmin):
    list_display = ['numero_nf', 'fornecedor', 'data_emissao', 'status', 'valor_total']
    list_filter = ['status']
    search_fields = ['numero_nf', 'fornecedor']
    inlines = [ItemRecebimentoInline]
    readonly_fields = ['data_recebimento', 'created_at', 'updated_at']
