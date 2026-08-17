from django.db import models


class Rua(models.Model):
    codigo = models.CharField(max_length=10, unique=True)
    descricao = models.CharField(max_length=100, blank=True)
    ativo = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Rua'
        verbose_name_plural = 'Ruas'
        ordering = ['codigo']

    def __str__(self):
        return f'Rua {self.codigo}'


class Prateleira(models.Model):
    rua = models.ForeignKey(Rua, on_delete=models.CASCADE, related_name='prateleiras')
    codigo = models.CharField(max_length=10)
    descricao = models.CharField(max_length=100, blank=True)
    ativo = models.BooleanField(default=True)

    class Meta:
        verbose_name = 'Prateleira'
        verbose_name_plural = 'Prateleiras'
        ordering = ['rua__codigo', 'codigo']
        unique_together = ['rua', 'codigo']

    def __str__(self):
        return f'{self.rua.codigo}-{self.codigo}'


class Posicao(models.Model):
    class Status(models.TextChoices):
        LIVRE = 'livre', 'Livre'
        OCUPADO = 'ocupado', 'Ocupado'
        BLOQUEADO = 'bloqueado', 'Bloqueado'
        RESERVADO = 'reservado', 'Reservado'

    class TipoPosicao(models.TextChoices):
        PADRAO = 'padrao', 'Padrão'
        PALLET = 'pallet', 'Pallet'
        PICKING = 'picking', 'Picking'
        QUARENTENA = 'quarentena', 'Quarentena'
        DEVOLUCAO = 'devolucao', 'Devolução'

    prateleira = models.ForeignKey(
        Prateleira, on_delete=models.CASCADE, related_name='posicoes'
    )
    codigo = models.CharField(max_length=10)
    nivel = models.PositiveSmallIntegerField(default=1, help_text='Nível/andar da posição (1=chão)')
    status = models.CharField(max_length=15, choices=Status.choices, default=Status.LIVRE)
    tipo = models.CharField(max_length=15, choices=TipoPosicao.choices, default=TipoPosicao.PADRAO)
    capacidade_kg = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    ativo = models.BooleanField(default=True)
    observacao = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Posição'
        verbose_name_plural = 'Posições'
        ordering = ['prateleira__rua__codigo', 'prateleira__codigo', 'nivel', 'codigo']
        unique_together = ['prateleira', 'codigo', 'nivel']

    def __str__(self):
        return f'{self.prateleira}-{self.nivel:02d}-{self.codigo}'

    @property
    def endereco_completo(self):
        return f'{self.prateleira.rua.codigo}-{self.prateleira.codigo}-{self.nivel:02d}-{self.codigo}'
