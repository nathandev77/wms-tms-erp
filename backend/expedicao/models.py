from django.db import models
from django.conf import settings


class PedidoExpedicao(models.Model):
    class Status(models.TextChoices):
        ABERTO = 'aberto', 'Aberto'
        EM_PICKING = 'em_picking', 'Em Picking'
        AGUARDANDO_EMBALAGEM = 'aguardando_embalagem', 'Aguardando Embalagem'
        EMBALADO = 'embalado', 'Embalado'
        EXPEDIDO = 'expedido', 'Expedido'
        CANCELADO = 'cancelado', 'Cancelado'

    class Prioridade(models.TextChoices):
        BAIXA = 'baixa', 'Baixa'
        NORMAL = 'normal', 'Normal'
        ALTA = 'alta', 'Alta'
        URGENTE = 'urgente', 'Urgente'

    numero = models.CharField(max_length=50, unique=True)
    cliente = models.CharField(max_length=200)
    cnpj_cpf_cliente = models.CharField(max_length=18, blank=True)
    endereco_entrega = models.TextField(blank=True)
    status = models.CharField(max_length=25, choices=Status.choices, default=Status.ABERTO)
    prioridade = models.CharField(
        max_length=10, choices=Prioridade.choices, default=Prioridade.NORMAL
    )
    data_pedido = models.DateTimeField(auto_now_add=True)
    data_prevista = models.DateField(null=True, blank=True)
    data_expedicao = models.DateTimeField(null=True, blank=True)
    responsavel = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='pedidos',
    )
    observacao = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Pedido de Expedição'
        verbose_name_plural = 'Pedidos de Expedição'
        ordering = ['-created_at']

    def __str__(self):
        return f'Pedido #{self.numero} | {self.cliente} | {self.get_status_display()}'


class ItemPedido(models.Model):
    pedido = models.ForeignKey(
        PedidoExpedicao, on_delete=models.CASCADE, related_name='itens'
    )
    produto = models.ForeignKey(
        'produtos.Produto', on_delete=models.PROTECT, related_name='itens_pedido'
    )
    posicao = models.ForeignKey(
        'armazem.Posicao', on_delete=models.SET_NULL, null=True, blank=True,
        related_name='itens_pedido',
    )
    quantidade_solicitada = models.IntegerField()
    quantidade_separada = models.IntegerField(default=0)

    class Meta:
        verbose_name = 'Item do Pedido'
        verbose_name_plural = 'Itens do Pedido'

    def __str__(self):
        return f'{self.produto.nome} | Solicitado: {self.quantidade_solicitada}'


class TarefaPicking(models.Model):
    class Status(models.TextChoices):
        PENDENTE = 'pendente', 'Pendente'
        EM_ANDAMENTO = 'em_andamento', 'Em Andamento'
        CONCLUIDA = 'concluida', 'Concluída'

    pedido = models.OneToOneField(
        PedidoExpedicao, on_delete=models.CASCADE, related_name='tarefa_picking'
    )
    operador = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='tarefas_picking',
    )
    status = models.CharField(max_length=15, choices=Status.choices, default=Status.PENDENTE)
    iniciado_em = models.DateTimeField(null=True, blank=True)
    concluido_em = models.DateTimeField(null=True, blank=True)

    class Meta:
        verbose_name = 'Tarefa de Picking'
        verbose_name_plural = 'Tarefas de Picking'

    def __str__(self):
        return f'Picking do Pedido #{self.pedido.numero}'
