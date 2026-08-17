from django.contrib import admin
from .models import Rua, Prateleira, Posicao


class PrateleiraInline(admin.TabularInline):
    model = Prateleira
    extra = 0


class PosicaoInline(admin.TabularInline):
    model = Posicao
    extra = 0


@admin.register(Rua)
class RuaAdmin(admin.ModelAdmin):
    list_display = ['codigo', 'descricao', 'ativo']
    inlines = [PrateleiraInline]


@admin.register(Prateleira)
class PrateleiraAdmin(admin.ModelAdmin):
    list_display = ['__str__', 'rua', 'ativo']
    list_filter = ['rua', 'ativo']
    inlines = [PosicaoInline]


@admin.register(Posicao)
class PosicaoAdmin(admin.ModelAdmin):
    list_display = ['endereco_completo', 'status', 'tipo', 'ativo']
    list_filter = ['status', 'tipo', 'ativo', 'prateleira__rua']
    search_fields = ['codigo', 'prateleira__codigo', 'prateleira__rua__codigo']
