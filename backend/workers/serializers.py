from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Company, Worker, Document, ExtensionProcess


class UserSerializer(serializers.ModelSerializer):
    """Serializer for User model"""

    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name", "is_staff"]
        read_only_fields = ["id"]


class CompanyListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for company lists"""

    total_workers = serializers.ReadOnlyField()
    active_workers = serializers.ReadOnlyField()

    class Meta:
        model = Company
        fields = [
            "id",
            "name",
            "industry",
            "contact_person",
            "contact_email",
            "contact_phone",
            "total_workers",
            "active_workers",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class CompanyDetailSerializer(serializers.ModelSerializer):
    """Detailed serializer for company with nested workers"""

    total_workers = serializers.ReadOnlyField()
    active_workers = serializers.ReadOnlyField()
    user = UserSerializer(read_only=True)

    class Meta:
        model = Company
        fields = [
            "id",
            "name",
            "industry",
            "address",
            "contact_person",
            "contact_email",
            "contact_phone",
            "user",
            "total_workers",
            "active_workers",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class DocumentListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for document lists"""

    worker_name = serializers.CharField(source="worker.name", read_only=True)
    worker_passport = serializers.CharField(
        source="worker.passport_number", read_only=True
    )
    company_name = serializers.CharField(source="worker.company.name", read_only=True)
    type_display = serializers.CharField(source="get_type_display", read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)
    is_expired = serializers.ReadOnlyField()
    days_until_expiry = serializers.ReadOnlyField()
    is_expiring_soon = serializers.ReadOnlyField()

    class Meta:
        model = Document
        fields = [
            "id",
            "type",
            "type_display",
            "number",
            "issue_date",
            "expiry_date",
            "status",
            "status_display",
            "worker",
            "worker_name",
            "worker_passport",
            "company_name",
            "is_expired",
            "days_until_expiry",
            "is_expiring_soon",
            "issuing_authority",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class DocumentDetailSerializer(serializers.ModelSerializer):
    """Detailed serializer for document"""

    worker_name = serializers.CharField(source="worker.name", read_only=True)
    worker_passport = serializers.CharField(
        source="worker.passport_number", read_only=True
    )
    company_name = serializers.CharField(source="worker.company.name", read_only=True)
    type_display = serializers.CharField(source="get_type_display", read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)
    is_expired = serializers.ReadOnlyField()
    days_until_expiry = serializers.ReadOnlyField()
    is_expiring_soon = serializers.ReadOnlyField()

    class Meta:
        model = Document
        fields = [
            "id",
            "type",
            "type_display",
            "number",
            "issue_date",
            "expiry_date",
            "status",
            "status_display",
            "worker",
            "worker_name",
            "worker_passport",
            "company_name",
            "issuing_authority",
            "notes",
            "file",
            "is_expired",
            "days_until_expiry",
            "is_expiring_soon",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class WorkerListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for worker lists"""

    company_name = serializers.CharField(source="company.name", read_only=True)
    age = serializers.ReadOnlyField()
    has_expired_documents = serializers.ReadOnlyField()

    class Meta:
        model = Worker
        fields = [
            "id",
            "name",
            "passport_number",
            "nationality",
            "date_of_birth",
            "age",
            "gender",
            "company",
            "company_name",
            "position",
            "department",
            "is_active",
            "has_expired_documents",
            "photo",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class WorkerDetailSerializer(serializers.ModelSerializer):
    """Detailed serializer for worker with nested documents"""

    company_name = serializers.CharField(source="company.name", read_only=True)
    company_details = CompanyListSerializer(source="company", read_only=True)
    documents = DocumentListSerializer(many=True, read_only=True)
    age = serializers.ReadOnlyField()
    has_expired_documents = serializers.ReadOnlyField()
    documents_expiring_soon_count = serializers.SerializerMethodField()

    class Meta:
        model = Worker
        fields = [
            "id",
            "name",
            "passport_number",
            "nationality",
            "date_of_birth",
            "age",
            "gender",
            "place_of_birth",
            "company",
            "company_name",
            "company_details",
            "position",
            "department",
            "join_date",
            "phone",
            "email",
            "address_in_indonesia",
            "photo",
            "is_active",
            "has_expired_documents",
            "documents_expiring_soon_count",
            "documents",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def get_documents_expiring_soon_count(self, obj):
        return obj.documents_expiring_soon.count()


class ExtensionProcessListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for extension process lists"""

    company_name = serializers.CharField(source="company.name", read_only=True)
    worker_name = serializers.CharField(source="worker.name", read_only=True)
    worker_passport = serializers.CharField(
        source="worker.passport_number", read_only=True
    )
    document_type = serializers.CharField(source="document.type", read_only=True)
    document_type_display = serializers.CharField(
        source="document.get_type_display", read_only=True
    )
    document_number = serializers.CharField(source="document.number", read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)
    assigned_to_name = serializers.CharField(
        source="assigned_to.username", read_only=True
    )
    processing_days = serializers.ReadOnlyField()

    class Meta:
        model = ExtensionProcess
        fields = [
            "id",
            "company",
            "company_name",
            "worker",
            "worker_name",
            "worker_passport",
            "document",
            "document_type",
            "document_type_display",
            "document_number",
            "status",
            "status_display",
            "submission_date",
            "approval_date",
            "completion_date",
            "assigned_to",
            "assigned_to_name",
            "processing_days",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class ExtensionProcessDetailSerializer(serializers.ModelSerializer):
    """Detailed serializer for extension process"""

    company_name = serializers.CharField(source="company.name", read_only=True)
    company_details = CompanyListSerializer(source="company", read_only=True)
    worker_name = serializers.CharField(source="worker.name", read_only=True)
    worker_details = WorkerListSerializer(source="worker", read_only=True)
    document_type = serializers.CharField(source="document.type", read_only=True)
    document_type_display = serializers.CharField(
        source="document.get_type_display", read_only=True
    )
    document_details = DocumentListSerializer(source="document", read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)
    assigned_to_details = UserSerializer(source="assigned_to", read_only=True)
    processing_days = serializers.ReadOnlyField()

    class Meta:
        model = ExtensionProcess
        fields = [
            "id",
            "company",
            "company_name",
            "company_details",
            "worker",
            "worker_name",
            "worker_details",
            "document",
            "document_type",
            "document_type_display",
            "document_details",
            "status",
            "status_display",
            "submission_date",
            "approval_date",
            "completion_date",
            "new_document_number",
            "new_issue_date",
            "new_expiry_date",
            "notes",
            "rejection_reason",
            "assigned_to",
            "assigned_to_details",
            "processing_days",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class DashboardStatsSerializer(serializers.Serializer):
    """Serializer for dashboard statistics"""

    total_companies = serializers.IntegerField()
    total_workers = serializers.IntegerField()
    active_workers = serializers.IntegerField()
    inactive_workers = serializers.IntegerField()
    total_documents = serializers.IntegerField()
    expired_documents = serializers.IntegerField()
    expiring_in_30_days = serializers.IntegerField()
    expiring_in_60_days = serializers.IntegerField()
    expiring_in_90_days = serializers.IntegerField()
    active_extension_processes = serializers.IntegerField()
    pending_extension_processes = serializers.IntegerField()
