from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    CompanyViewSet,
    WorkerViewSet,
    DocumentViewSet,
    ExtensionProcessViewSet,
    DashboardViewSet,
)

router = DefaultRouter()
router.register(r"companies", CompanyViewSet, basename="company")
router.register(r"workers", WorkerViewSet, basename="worker")
router.register(r"documents", DocumentViewSet, basename="document")
router.register(r"extensions", ExtensionProcessViewSet, basename="extension")
router.register(r"dashboard", DashboardViewSet, basename="dashboard")

urlpatterns = [
    path("", include(router.urls)),
]
