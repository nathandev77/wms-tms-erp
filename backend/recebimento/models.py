from django.db import models
from django.conf import settings


class RecebimentoNF(models.Model):
    class Status(models.TextChoices):
        RASCUNHO = 'rascunho', 'Rascunho'
        EM_CONFERENCIA = 'em_conferencia', 'Em Conferência'
        CONCLUIDO = 'concluido', 'Concluído'
        CANCELADO = 'cancelado', 'Cancelado'

    numero_nf = models.CharField(max_length=50)
    serie = models.CharField(max_length=10, default='1')
    fornecedor = models.CharField(max_length=200)
    cnpj_fornecedor = models.CharField(max_length=18, blank=True)
    data_emissao = models.DateField()
    data_recebimento = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.RASCUNHO)
    observacao = models.TextField(blank=True)
    responsavel = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='recebimentos',
    )
    valor_total = models.DecimalField(max_digits=14, decimal_places=2, default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Recebimento (NF)'
        verbose_name_plural = 'Recebimentos (NF)'
        ordering = ['-created_at']

    def __str__(self):
        return f'NF {self.numero_nf} | {self.fornecedor} | {self.get_status_display()}'


class ItemRecebimento(models.Model):
    class Status(models.TextChoices):
        PENDENTE = 'pendente', 'Pendente'
        CONFERIDO = 'conferido', 'Conferido'
        DIVERGENTE = 'divergente', 'Divergente'

    recebimento = models.ForeignKey(
        RecebimentoNF, on_delete=models.CASCADE, related_name='itens'
    )
    produto = models.ForeignKey(
        'produtos.Produto', on_delete=models.PROTECT, related_name='itens_recebimento'
    )
    posicao = models.ForeignKey(
        'armazem.Posicao', on_delete=models.SET_NULL, null=True, blank=True,
        related_name='itens_recebimento',
    )
    quantidade_nf = models.IntegerField()
    quantidade_recebida = models.IntegerField(default=0)
    lote = models.CharField(max_length=50, blank=True)
    validade = models.DateField(null=True, blank=True)
    custo_unitario = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    status = models.CharField(max_length=15, choices=Status.choices, default=Status.PENDENTE)

    class Meta:
        verbose_name = 'Item de Recebimento'
        verbose_name_plural = 'Itens de Recebimento'

    def __str__(self):
        return f'{self.produto.nome} | Qtd NF: {self.quantidade_nf} | Recebido: {self.quantidade_recebida}'
