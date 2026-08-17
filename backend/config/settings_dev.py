"""
Configurações de desenvolvimento com SQLite (sem precisar de PostgreSQL).
Use: python manage.py runserver --settings=config.settings_dev
"""
from .settings import *

# Sobrescreve o banco para SQLite (mais simples para desenvolvimento)
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}

# Desabilita Redis (usa cache em memória)
CACHES = {
    'default': {
        'BACKEND': 'django.core.cache.backends.locmem.LocMemCache',
    }
}

# Sem Celery em modo dev
CELERY_TASK_ALWAYS_EAGER = True

print("Modo DEV com SQLite ativado!")
