from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from django_filters.rest_framework import DjangoFilterBackend
from django.utils import timezone
from django.db.models import Q, Count
from datetime import timedelta
import csv
from django.http import HttpResponse
from openpyxl import Workbook

from .models import Company, Worker, Document, ExtensionProcess
from .serializers import (
    CompanyListSerializer,
    CompanyDetailSerializer,
    WorkerListSerializer,
    WorkerDetailSerializer,
    DocumentListSerializer,
    DocumentDetailSerializer,
    ExtensionProcessListSerializer,
    ExtensionProcessDetailSerializer,
    DashboardStatsSerializer,
)
from .permissions import IsAdminOrCompanyOwner


class CompanyViewSet(viewsets.ModelViewSet):
    """ViewSet for Company model"""

    queryset = Company.objects.all()
    permission_classes = [IsAuthenticated]
    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter,
    ]
    filterset_fields = ["industry"]
    search_fields = ["name", "contact_person", "contact_email"]
    ordering_fields = ["name", "created_at", "updated_at"]
    ordering = ["name"]

    def get_serializer_class(self):
        if self.action == "retrieve":
            return CompanyDetailSerializer
        return CompanyListSerializer

    def get_queryset(self):
        """Filter companies based on user role"""
        user = self.request.user
        if user.is_staff:
            # Admin can see all companies
            return Company.objects.all()
        else:
            # Client can only see their own company
            try:
                return Company.objects.filter(id=user.company.id)
            except:
                return Company.objects.none()

    @action(detail=True, methods=["get"])
    def workers(self, request, pk=None):
        """Get all workers for a specific company"""
        company = self.get_object()
        workers = company.workers.all()
        serializer = WorkerListSerializer(workers, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=["get"])
    def documents(self, request, pk=None):
        """Get all documents for workers in a specific company"""
        company = self.get_object()
        documents = Document.objects.filter(worker__company=company)
        serializer = DocumentListSerializer(documents, many=True)
        return Response(serializer.data)


class WorkerViewSet(viewsets.ModelViewSet):
    """ViewSet for Worker model"""

    queryset = Worker.objects.select_related("company").all()
    permission_classes = [IsAuthenticated]
    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter,
    ]
    filterset_fields = ["company", "nationality", "is_active", "gender"]
    search_fields = ["name", "passport_number", "position", "nationality"]
    ordering_fields = ["name", "created_at", "date_of_birth"]
    ordering = ["name"]

    def get_serializer_class(self):
        if self.action == "retrieve":
            return WorkerDetailSerializer
        return WorkerListSerializer

    def get_queryset(self):
        """Filter workers based on user role"""
        user = self.request.user
        if user.is_staff:
            # Admin can see all workers
            return Worker.objects.select_related("company").all()
        else:
            # Client can only see workers from their company
            try:
                return Worker.objects.filter(company=user.company).select_related(
                    "company"
                )
            except:
                return Worker.objects.none()

    @action(detail=True, methods=["get"])
    def documents(self, request, pk=None):
        """Get all documents for a specific worker"""
        worker = self.get_object()
        documents = worker.documents.all()
        serializer = DocumentListSerializer(documents, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=["get"])
    def expiring_documents(self, request):
        """Get workers with documents expiring soon"""
        days = int(request.query_params.get("days", 30))
        target_date = timezone.now().date() + timedelta(days=days)

        workers = (
            self.get_queryset()
            .filter(
                documents__expiry_date__lte=target_date,
                documents__expiry_date__gte=timezone.now().date(),
            )
            .distinct()
        )

        serializer = self.get_serializer(workers, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=["get"])
    def export_csv(self, request):
        """Export workers to CSV"""
        response = HttpResponse(content_type="text/csv")
        response["Content-Disposition"] = 'attachment; filename="workers.csv"'

        writer = csv.writer(response)
        writer.writerow(
            [
                "Name",
                "Passport Number",
                "Nationality",
                "Date of Birth",
                "Company",
                "Position",
                "Department",
                "Status",
            ]
        )

        for worker in self.get_queryset():
            writer.writerow(
                [
                    worker.name,
                    worker.passport_number,
                    worker.nationality,
                    worker.date_of_birth,
                    worker.company.name,
                    worker.position,
                    worker.department or "",
                    "Active" if worker.is_active else "Inactive",
                ]
            )

        return response


class DocumentViewSet(viewsets.ModelViewSet):
    """ViewSet for Document model"""

    queryset = Document.objects.select_related("worker", "worker__company").all()
    permission_classes = [IsAuthenticated]
    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter,
    ]
    filterset_fields = ["type", "status", "worker", "worker__company"]
    search_fields = ["number", "worker__name", "worker__passport_number"]
    ordering_fields = ["expiry_date", "issue_date", "created_at"]
    ordering = ["expiry_date"]

    def get_serializer_class(self):
        if self.action == "retrieve":
            return DocumentDetailSerializer
        return DocumentListSerializer

    def get_queryset(self):
        """Filter documents based on user role"""
        user = self.request.user
        if user.is_staff:
            # Admin can see all documents
            return Document.objects.select_related("worker", "worker__company").all()
        else:
            # Client can only see documents for their company's workers
            try:
                return Document.objects.filter(
                    worker__company=user.company
                ).select_related("worker", "worker__company")
            except:
                return Document.objects.none()

    @action(detail=False, methods=["get"])
    def expiring_soon(self, request):
        """Get documents expiring in the next X days"""
        days = int(request.query_params.get("days", 30))
        target_date = timezone.now().date() + timedelta(days=days)

        documents = self.get_queryset().filter(
            expiry_date__lte=target_date,
            expiry_date__gte=timezone.now().date(),
            status="active",
        )

        serializer = self.get_serializer(documents, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=["get"])
    def expired(self, request):
        """Get all expired documents"""
        documents = self.get_queryset().filter(expiry_date__lt=timezone.now().date())

        serializer = self.get_serializer(documents, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=["get"])
    def by_type(self, request):
        """Get document counts by type"""
        doc_type = request.query_params.get("type")
        if not doc_type:
            return Response(
                {"error": "type parameter is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        documents = self.get_queryset().filter(type=doc_type)
        serializer = self.get_serializer(documents, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=["get"])
    def export_csv(self, request):
        """Export documents to CSV"""
        response = HttpResponse(content_type="text/csv")
        response["Content-Disposition"] = 'attachment; filename="documents.csv"'

        writer = csv.writer(response)
        writer.writerow(
            [
                "Document Type",
                "Number",
                "Worker Name",
                "Passport Number",
                "Company",
                "Issue Date",
                "Expiry Date",
                "Status",
                "Days Until Expiry",
            ]
        )

        for doc in self.get_queryset():
            writer.writerow(
                [
                    doc.get_type_display(),
                    doc.number,
                    doc.worker.name,
                    doc.worker.passport_number,
                    doc.worker.company.name,
                    doc.issue_date,
                    doc.expiry_date,
                    doc.get_status_display(),
                    doc.days_until_expiry,
                ]
            )

        return response

    @action(detail=False, methods=["get"])
    def export_excel(self, request):
        """Export documents to Excel"""
        wb = Workbook()
        ws = wb.active
        ws.title = "Documents"

        # Headers
        headers = [
            "Document Type",
            "Number",
            "Worker Name",
            "Passport Number",
            "Company",
            "Issue Date",
            "Expiry Date",
            "Status",
            "Days Until Expiry",
        ]
        ws.append(headers)

        # Data
        for doc in self.get_queryset():
            ws.append(
                [
                    doc.get_type_display(),
                    doc.number,
                    doc.worker.name,
                    doc.worker.passport_number,
                    doc.worker.company.name,
                    doc.issue_date.strftime("%Y-%m-%d"),
                    doc.expiry_date.strftime("%Y-%m-%d"),
                    doc.get_status_display(),
                    doc.days_until_expiry,
                ]
            )

        response = HttpResponse(
            content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        )
        response["Content-Disposition"] = 'attachment; filename="documents.xlsx"'
        wb.save(response)

        return response


class ExtensionProcessViewSet(viewsets.ModelViewSet):
    """ViewSet for ExtensionProcess model"""

    queryset = ExtensionProcess.objects.select_related(
        "company", "worker", "document", "assigned_to"
    ).all()
    permission_classes = [IsAuthenticated]
    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter,
    ]
    filterset_fields = ["status", "company", "worker", "document__type"]
    search_fields = ["worker__name", "document__number", "company__name"]
    ordering_fields = ["created_at", "submission_date", "updated_at"]
    ordering = ["-created_at"]

    def get_serializer_class(self):
        if self.action == "retrieve":
            return ExtensionProcessDetailSerializer
        return ExtensionProcessListSerializer

    def get_queryset(self):
        """Filter extension processes based on user role"""
        user = self.request.user
        if user.is_staff:
            # Admin can see all extension processes
            return ExtensionProcess.objects.select_related(
                "company", "worker", "document", "assigned_to"
            ).all()
        else:
            # Client can only see their company's extension processes
            try:
                return ExtensionProcess.objects.filter(
                    company=user.company
                ).select_related("company", "worker", "document", "assigned_to")
            except:
                return ExtensionProcess.objects.none()

    @action(detail=True, methods=["post"])
    def submit(self, request, pk=None):
        """Submit extension process for review"""
        extension = self.get_object()
        if extension.status != "draft":
            return Response(
                {"error": "Only draft processes can be submitted"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        extension.status = "pending"
        extension.submission_date = timezone.now().date()
        extension.save()

        serializer = self.get_serializer(extension)
        return Response(serializer.data)

    @action(detail=True, methods=["post"], permission_classes=[IsAdminUser])
    def approve(self, request, pk=None):
        """Approve extension process (admin only)"""
        extension = self.get_object()
        if extension.status != "pending":
            return Response(
                {"error": "Only pending processes can be approved"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        extension.status = "approved"
        extension.approval_date = timezone.now().date()
        extension.save()

        serializer = self.get_serializer(extension)
        return Response(serializer.data)

    @action(detail=True, methods=["post"], permission_classes=[IsAdminUser])
    def reject(self, request, pk=None):
        """Reject extension process (admin only)"""
        extension = self.get_object()
        if extension.status != "pending":
            return Response(
                {"error": "Only pending processes can be rejected"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        rejection_reason = request.data.get("rejection_reason", "")
        extension.status = "rejected"
        extension.rejection_reason = rejection_reason
        extension.save()

        serializer = self.get_serializer(extension)
        return Response(serializer.data)

    @action(detail=True, methods=["post"], permission_classes=[IsAdminUser])
    def complete(self, request, pk=None):
        """Mark extension process as completed (admin only)"""
        extension = self.get_object()
        if extension.status != "approved":
            return Response(
                {"error": "Only approved processes can be completed"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Update with new document information
        extension.new_document_number = request.data.get("new_document_number")
        extension.new_issue_date = request.data.get("new_issue_date")
        extension.new_expiry_date = request.data.get("new_expiry_date")
        extension.status = "completed"
        extension.completion_date = timezone.now().date()
        extension.save()

        # Optionally update the original document
        if extension.new_expiry_date:
            document = extension.document
            document.expiry_date = extension.new_expiry_date
            if extension.new_document_number:
                document.number = extension.new_document_number
            if extension.new_issue_date:
                document.issue_date = extension.new_issue_date
            document.status = "active"
            document.save()

        serializer = self.get_serializer(extension)
        return Response(serializer.data)

    @action(detail=False, methods=["get"])
    def statistics(self, request):
        """Get extension process statistics"""
        queryset = self.get_queryset()

        stats = {
            "total": queryset.count(),
            "draft": queryset.filter(status="draft").count(),
            "pending": queryset.filter(status="pending").count(),
            "approved": queryset.filter(status="approved").count(),
            "completed": queryset.filter(status="completed").count(),
            "rejected": queryset.filter(status="rejected").count(),
        }

        return Response(stats)


class DashboardViewSet(viewsets.ViewSet):
    """ViewSet for dashboard statistics and summary"""

    permission_classes = [IsAuthenticated]

    @action(detail=False, methods=["get"])
    def stats(self, request):
        """Get dashboard statistics"""
        user = request.user

        # Base querysets filtered by user role
        if user.is_staff:
            companies = Company.objects.all()
            workers = Worker.objects.all()
            documents = Document.objects.all()
            extensions = ExtensionProcess.objects.all()
        else:
            try:
                companies = Company.objects.filter(id=user.company.id)
                workers = Worker.objects.filter(company=user.company)
                documents = Document.objects.filter(worker__company=user.company)
                extensions = ExtensionProcess.objects.filter(company=user.company)
            except:
                companies = Company.objects.none()
                workers = Worker.objects.none()
                documents = Document.objects.none()
                extensions = ExtensionProcess.objects.none()

        # Calculate statistics
        today = timezone.now().date()
        thirty_days = today + timedelta(days=30)
        sixty_days = today + timedelta(days=60)
        ninety_days = today + timedelta(days=90)

        stats = {
            "total_companies": companies.count(),
            "total_workers": workers.count(),
            "active_workers": workers.filter(is_active=True).count(),
            "inactive_workers": workers.filter(is_active=False).count(),
            "total_documents": documents.count(),
            "expired_documents": documents.filter(expiry_date__lt=today).count(),
            "expiring_in_30_days": documents.filter(
                expiry_date__gte=today, expiry_date__lte=thirty_days
            ).count(),
            "expiring_in_60_days": documents.filter(
                expiry_date__gte=today, expiry_date__lte=sixty_days
            ).count(),
            "expiring_in_90_days": documents.filter(
                expiry_date__gte=today, expiry_date__lte=ninety_days
            ).count(),
            "active_extension_processes": extensions.filter(
                status__in=["draft", "pending", "approved"]
            ).count(),
            "pending_extension_processes": extensions.filter(status="pending").count(),
        }

        serializer = DashboardStatsSerializer(stats)
        return Response(serializer.data)

    @action(detail=False, methods=["get"])
    def expiring_documents(self, request):
        """Get documents expiring in the next X days"""
        user = request.user
        days = int(request.query_params.get("days", 30))

        # Filter based on user role
        if user.is_staff:
            documents = Document.objects.all()
        else:
            try:
                documents = Document.objects.filter(worker__company=user.company)
            except:
                documents = Document.objects.none()

        target_date = timezone.now().date() + timedelta(days=days)
        documents = documents.filter(
            expiry_date__lte=target_date, expiry_date__gte=timezone.now().date()
        ).select_related("worker", "worker__company")

        serializer = DocumentListSerializer(documents, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=["get"])
    def recent_activities(self, request):
        """Get recent activities (recently updated extensions)"""
        user = request.user
        limit = int(request.query_params.get("limit", 10))

        # Filter based on user role
        if user.is_staff:
            extensions = ExtensionProcess.objects.all()
        else:
            try:
                extensions = ExtensionProcess.objects.filter(company=user.company)
            except:
                extensions = ExtensionProcess.objects.none()

        extensions = extensions.select_related(
            "company", "worker", "document"
        ).order_by("-updated_at")[:limit]

        serializer = ExtensionProcessListSerializer(extensions, many=True)
        return Response(serializer.data)
