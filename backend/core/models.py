from django.contrib.auth.models import AbstractUser
from django.db import models


class CustomUser(AbstractUser):
    class Perfil(models.TextChoices):
        ADMIN = 'admin', 'Administrador'
        SUPERVISOR = 'supervisor', 'Supervisor'
        OPERADOR = 'operador', 'Operador'

    perfil = models.CharField(
        max_length=20,
        choices=Perfil.choices,
        default=Perfil.OPERADOR,
    )
    telefone = models.CharField(max_length=20, blank=True)
    avatar = models.ImageField(upload_to='avatars/', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Usuário'
        verbose_name_plural = 'Usuários'
        ordering = ['username']

    def __str__(self):
        return f'{self.get_full_name() or self.username} ({self.get_perfil_display()})'

    @property
    def is_admin(self):
        return self.perfil == self.Perfil.ADMIN

    @property
    def is_supervisor(self):
        return self.perfil in [self.Perfil.ADMIN, self.Perfil.SUPERVISOR]
