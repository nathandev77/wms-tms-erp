from django.db import models


class Categoria(models.Model):
    nome = models.CharField(max_length=100, unique=True)
    descricao = models.TextField(blank=True)
    ativo = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Categoria'
        verbose_name_plural = 'Categorias'
        ordering = ['nome']

    def __str__(self):
        return self.nome


class UnidadeMedida(models.TextChoices):
    UNIDADE = 'UN', 'Unidade'
    CAIXA = 'CX', 'Caixa'
    PALLET = 'PLT', 'Pallet'
    QUILOGRAMA = 'KG', 'Quilograma'
    LITRO = 'LT', 'Litro'
    METRO = 'MT', 'Metro'
    PACK = 'PK', 'Pack'


class Produto(models.Model):
    codigo = models.CharField(max_length=50, unique=True)
    sku = models.CharField(max_length=100, unique=True)
    nome = models.CharField(max_length=200)
    descricao = models.TextField(blank=True)
    categoria = models.ForeignKey(
        Categoria,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='produtos',
    )
    unidade_medida = models.CharField(
        max_length=3,
        choices=UnidadeMedida.choices,
        default=UnidadeMedida.UNIDADE,
    )
    peso_kg = models.DecimalField(max_digits=10, decimal_places=3, default=0)
    altura_cm = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    largura_cm = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    profundidade_cm = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    estoque_minimo = models.IntegerField(default=0)
    estoque_maximo = models.IntegerField(default=0)
    custo_unitario = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    imagem = models.ImageField(upload_to='produtos/', null=True, blank=True)
    ativo = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Produto'
        verbose_name_plural = 'Produtos'
        ordering = ['nome']

    def __str__(self):
        return f'[{self.codigo}] {self.nome}'

    @property
    def volume_m3(self):
        return (self.altura_cm * self.largura_cm * self.profundidade_cm) / 1_000_000
