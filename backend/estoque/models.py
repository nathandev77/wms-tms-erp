from django.db import models
from django.conf import settings


class EstoquePosicao(models.Model):
    """Saldo de estoque de um produto em uma posição específica."""
    produto = models.ForeignKey(
        'produtos.Produto',
        on_delete=models.PROTECT,
        related_name='estoques',
    )
    posicao = models.ForeignKey(
        'armazem.Posicao',
        on_delete=models.PROTECT,
        related_name='estoques',
    )
    quantidade = models.IntegerField(default=0)
    lote = models.CharField(max_length=50, blank=True)
    validade = models.DateField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Estoque por Posição'
        verbose_name_plural = 'Estoques por Posição'
        unique_together = ['produto', 'posicao', 'lote']
        ordering = ['produto__nome', 'posicao__codigo']

    def __str__(self):
        return f'{self.produto.nome} | {self.posicao.endereco_completo} | Qtd: {self.quantidade}'


class Movimentacao(models.Model):
    class Tipo(models.TextChoices):
        ENTRADA = 'entrada', 'Entrada'
        SAIDA = 'saida', 'Saída'
        TRANSFERENCIA = 'transferencia', 'Transferência'
        AJUSTE_POSITIVO = 'ajuste_positivo', 'Ajuste Positivo'
        AJUSTE_NEGATIVO = 'ajuste_negativo', 'Ajuste Negativo'
        INVENTARIO = 'inventario', 'Inventário'

    produto = models.ForeignKey(
        'produtos.Produto',
        on_delete=models.PROTECT,
        related_name='movimentacoes',
    )
    posicao_origem = models.ForeignKey(
        'armazem.Posicao',
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='movimentacoes_origem',
    )
    posicao_destino = models.ForeignKey(
        'armazem.Posicao',
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='movimentacoes_destino',
    )
    tipo = models.CharField(max_length=20, choices=Tipo.choices)
    quantidade = models.IntegerField()
    lote = models.CharField(max_length=50, blank=True)
    documento_ref = models.CharField(max_length=100, blank=True, help_text='NF, pedido ou inventário de referência')
    observacao = models.TextField(blank=True)
    usuario = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='movimentacoes',
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Movimentação'
        verbose_name_plural = 'Movimentações'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.get_tipo_display()} | {self.produto.nome} | {self.quantidade} | {self.created_at:%d/%m/%Y %H:%M}'


class InventarioContagem(models.Model):
    class Status(models.TextChoices):
        ABERTO = 'aberto', 'Aberto'
        EM_ANDAMENTO = 'em_andamento', 'Em Andamento'
        CONCLUIDO = 'concluido', 'Concluído'
        CANCELADO = 'cancelado', 'Cancelado'

    descricao = models.CharField(max_length=200)
    status = models.CharField(max_length=15, choices=Status.choices, default=Status.ABERTO)
    responsavel = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='inventarios',
    )
    data_inicio = models.DateTimeField(auto_now_add=True)
    data_conclusao = models.DateTimeField(null=True, blank=True)

    class Meta:
        verbose_name = 'Inventário'
        verbose_name_plural = 'Inventários'
        ordering = ['-data_inicio']

    def __str__(self):
        return f'Inventário #{self.id} — {self.descricao}'


class ItemInventario(models.Model):
    inventario = models.ForeignKey(
        InventarioContagem, on_delete=models.CASCADE, related_name='itens'
    )
    posicao = models.ForeignKey('armazem.Posicao', on_delete=models.PROTECT)
    produto = models.ForeignKey('produtos.Produto', on_delete=models.PROTECT)
    quantidade_sistema = models.IntegerField(default=0)
    quantidade_contada = models.IntegerField(null=True, blank=True)
    divergencia = models.IntegerField(default=0)
    contado_por = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True, blank=True,
    )
    contado_em = models.DateTimeField(null=True, blank=True)

    class Meta:
        verbose_name = 'Item de Inventário'
        verbose_name_plural = 'Itens de Inventário'

    def __str__(self):
        return f'{self.produto.nome} | {self.posicao}'
