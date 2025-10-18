from django.contrib import admin
from django.utils.html import format_html
from django.utils import timezone
from .models import Company, Worker, Document, ExtensionProcess


@admin.register(Company)
class CompanyAdmin(admin.ModelAdmin):
    """Admin configuration for Company model"""

    list_display = [
        "name",
        "industry",
        "contact_person",
        "contact_email",
        "total_workers",
        "created_at",
    ]
    list_filter = ["industry", "created_at"]
    search_fields = ["name", "contact_person", "contact_email"]
    readonly_fields = ["created_at", "updated_at"]
    fieldsets = (
        ("Basic Information", {"fields": ("name", "industry")}),
        (
            "Contact Details",
            {"fields": ("contact_person", "contact_email", "contact_phone", "address")},
        ),
        ("User Association", {"fields": ("user",)}),
        ("Timestamps", {"fields": ("created_at", "updated_at")}),
    )

    def total_workers(self, obj):
        return obj.total_workers

    total_workers.short_description = "Total Workers"


@admin.register(Worker)
class WorkerAdmin(admin.ModelAdmin):
    """Admin configuration for Worker model"""

    list_display = [
        "name",
        "passport_number",
        "nationality",
        "company",
        "position",
        "is_active",
        "status_badge",
        "created_at",
    ]
    list_filter = ["company", "nationality", "is_active", "gender", "created_at"]
    search_fields = ["name", "passport_number", "position", "nationality"]
    readonly_fields = ["created_at", "updated_at", "age"]
    date_hierarchy = "created_at"
    fieldsets = (
        (
            "Personal Information",
            {
                "fields": (
                    "name",
                    "passport_number",
                    "nationality",
                    "date_of_birth",
                    "age",
                    "gender",
                    "place_of_birth",
                    "photo",
                )
            },
        ),
        (
            "Employment Information",
            {"fields": ("company", "position", "department", "join_date")},
        ),
        (
            "Contact Information",
            {"fields": ("phone", "email", "address_in_indonesia")},
        ),
        ("Status", {"fields": ("is_active",)}),
        ("Timestamps", {"fields": ("created_at", "updated_at")}),
    )

    def status_badge(self, obj):
        if obj.has_expired_documents:
            return format_html(
                '<span style="color: white; background-color: red; padding: 3px 10px; border-radius: 3px;">Expired Docs</span>'
            )
        elif obj.documents_expiring_soon.exists():
            return format_html(
                '<span style="color: white; background-color: orange; padding: 3px 10px; border-radius: 3px;">Expiring Soon</span>'
            )
        return format_html(
            '<span style="color: white; background-color: green; padding: 3px 10px; border-radius: 3px;">OK</span>'
        )

    status_badge.short_description = "Document Status"


@admin.register(Document)
class DocumentAdmin(admin.ModelAdmin):
    """Admin configuration for Document model"""

    list_display = [
        "type",
        "number",
        "worker",
        "issue_date",
        "expiry_date",
        "status_badge",
        "days_remaining",
        "created_at",
    ]
    list_filter = ["type", "status", "issue_date", "expiry_date", "created_at"]
    search_fields = ["number", "worker__name", "worker__passport_number"]
    readonly_fields = [
        "created_at",
        "updated_at",
        "is_expired",
        "days_until_expiry",
        "is_expiring_soon",
    ]
    date_hierarchy = "expiry_date"
    fieldsets = (
        (
            "Document Information",
            {"fields": ("type", "number", "issue_date", "expiry_date", "status")},
        ),
        ("Worker", {"fields": ("worker",)}),
        (
            "Additional Details",
            {"fields": ("issuing_authority", "notes", "file")},
        ),
        (
            "Computed Fields",
            {
                "fields": ("is_expired", "days_until_expiry", "is_expiring_soon"),
                "classes": ("collapse",),
            },
        ),
        ("Timestamps", {"fields": ("created_at", "updated_at")}),
    )

    def status_badge(self, obj):
        if obj.is_expired:
            return format_html(
                '<span style="color: white; background-color: red; padding: 3px 10px; border-radius: 3px;">EXPIRED</span>'
            )
        elif obj.is_expiring_soon:
            return format_html(
                '<span style="color: white; background-color: orange; padding: 3px 10px; border-radius: 3px;">EXPIRING SOON</span>'
            )
        return format_html(
            '<span style="color: white; background-color: green; padding: 3px 10px; border-radius: 3px;">ACTIVE</span>'
        )

    status_badge.short_description = "Status"

    def days_remaining(self, obj):
        days = obj.days_until_expiry
        if days < 0:
            return format_html(
                '<span style="color: red;">{} days ago</span>', abs(days)
            )
        elif days <= 30:
            return format_html('<span style="color: orange;">{} days</span>', days)
        return format_html('<span style="color: green;">{} days</span>', days)

    days_remaining.short_description = "Days Until Expiry"

    def save_model(self, request, obj, form, change):
        """Auto-update status when saving"""
        super().save_model(request, obj, form, change)


@admin.register(ExtensionProcess)
class ExtensionProcessAdmin(admin.ModelAdmin):
    """Admin configuration for ExtensionProcess model"""

    list_display = [
        "id",
        "worker",
        "document_type",
        "company",
        "status_badge",
        "submission_date",
        "assigned_to",
        "processing_time",
        "created_at",
    ]
    list_filter = [
        "status",
        "submission_date",
        "approval_date",
        "completion_date",
        "created_at",
    ]
    search_fields = [
        "worker__name",
        "worker__passport_number",
        "document__number",
        "company__name",
    ]
    readonly_fields = ["created_at", "updated_at", "processing_days"]
    date_hierarchy = "created_at"
    fieldsets = (
        ("Process Information", {"fields": ("status", "assigned_to")}),
        ("Relationships", {"fields": ("company", "worker", "document")}),
        (
            "Dates",
            {
                "fields": (
                    "submission_date",
                    "approval_date",
                    "completion_date",
                    "processing_days",
                )
            },
        ),
        (
            "New Document Information",
            {
                "fields": ("new_document_number", "new_issue_date", "new_expiry_date"),
                "classes": ("collapse",),
            },
        ),
        ("Notes", {"fields": ("notes", "rejection_reason")}),
        ("Timestamps", {"fields": ("created_at", "updated_at")}),
    )

    def status_badge(self, obj):
        status_colors = {
            "draft": "gray",
            "pending": "orange",
            "approved": "blue",
            "completed": "green",
            "rejected": "red",
            "cancelled": "darkgray",
        }
        color = status_colors.get(obj.status, "gray")
        return format_html(
            '<span style="color: white; background-color: {}; padding: 3px 10px; border-radius: 3px;">{}</span>',
            color,
            obj.get_status_display().upper(),
        )

    status_badge.short_description = "Status"

    def document_type(self, obj):
        return obj.document.get_type_display()

    document_type.short_description = "Document Type"

    def processing_time(self, obj):
        days = obj.processing_days
        if days == 0:
            return "Not started"
        return f"{days} days"

    processing_time.short_description = "Processing Time"


# Customize admin site
admin.site.site_header = "TKA Dashboard Administration"
admin.site.site_title = "TKA Dashboard Admin"
admin.site.index_title = "Welcome to TKA Dashboard Administration"
