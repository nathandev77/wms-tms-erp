from django.contrib import admin
from .models import Produto, Categoria


@admin.register(Categoria)
class CategoriaAdmin(admin.ModelAdmin):
    list_display = ['nome', 'ativo', 'created_at']
    search_fields = ['nome']
    list_filter = ['ativo']


@admin.register(Produto)
class ProdutoAdmin(admin.ModelAdmin):
    list_display = ['codigo', 'sku', 'nome', 'categoria', 'unidade_medida', 'estoque_minimo', 'ativo']
    search_fields = ['codigo', 'sku', 'nome']
    list_filter = ['categoria', 'unidade_medida', 'ativo']
    readonly_fields = ['created_at', 'updated_at']
