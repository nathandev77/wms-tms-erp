from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView, SpectacularRedocView

urlpatterns = [
    path('admin/', admin.site.urls),

    # API
    path('api/', include([
        path('auth/', include('core.urls')),
        path('produtos/', include('produtos.urls')),
        path('armazem/', include('armazem.urls')),
        path('estoque/', include('estoque.urls')),
        path('recebimento/', include('recebimento.urls')),
        path('expedicao/', include('expedicao.urls')),
        path('relatorios/', include('relatorios.urls')),
    ])),

    # Documentação
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path('api/redoc/', SpectacularRedocView.as_view(url_name='schema'), name='redoc'),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
