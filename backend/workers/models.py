from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone
from datetime import timedelta


class Company(models.Model):
    """Model representing a company that employs foreign workers"""

    INDUSTRY_CHOICES = [
        ("manufacturing", "Manufacturing"),
        ("construction", "Construction"),
        ("mining", "Mining"),
        ("agriculture", "Agriculture"),
        ("services", "Services"),
        ("technology", "Technology"),
        ("healthcare", "Healthcare"),
        ("education", "Education"),
        ("other", "Other"),
    ]

    name = models.CharField(max_length=255, unique=True)
    industry = models.CharField(max_length=50, choices=INDUSTRY_CHOICES)
    address = models.TextField()
    contact_person = models.CharField(max_length=255)
    contact_email = models.EmailField(blank=True, null=True)
    contact_phone = models.CharField(max_length=20, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    # One-to-one link to user for client company access (one user = one company)
    user = models.OneToOneField(
        User, on_delete=models.SET_NULL, null=True, blank=True, related_name="company"
    )

    class Meta:
        verbose_name_plural = "Companies"
        ordering = ["name"]

    def __str__(self):
        return self.name

    @property
    def total_workers(self):
        return self.workers.count()

    @property
    def active_workers(self):
        return self.workers.filter(is_active=True).count()


class Worker(models.Model):
    """Model representing a foreign worker (TKA)"""

    GENDER_CHOICES = [
        ("M", "Male"),
        ("F", "Female"),
    ]

    # Personal Information
    name = models.CharField(max_length=255)
    passport_number = models.CharField(max_length=50, unique=True)
    nationality = models.CharField(max_length=100)
    date_of_birth = models.DateField()
    gender = models.CharField(max_length=1, choices=GENDER_CHOICES, default="M")
    place_of_birth = models.CharField(max_length=255, blank=True, null=True)

    # Employment Information
    company = models.ForeignKey(
        Company, on_delete=models.CASCADE, related_name="workers"
    )
    position = models.CharField(max_length=255)
    department = models.CharField(max_length=255, blank=True, null=True)
    join_date = models.DateField(blank=True, null=True)

    # Contact Information
    phone = models.CharField(max_length=20, blank=True, null=True)
    email = models.EmailField(blank=True, null=True)
    address_in_indonesia = models.TextField(blank=True, null=True)

    # Photo
    photo = models.ImageField(upload_to="workers/photos/", blank=True, null=True)

    # Status
    is_active = models.BooleanField(default=True)

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return f"{self.name} - {self.passport_number}"

    @property
    def age(self):
        today = timezone.now().date()
        return (
            today.year
            - self.date_of_birth.year
            - (
                (today.month, today.day)
                < (self.date_of_birth.month, self.date_of_birth.day)
            )
        )

    @property
    def has_expired_documents(self):
        return self.documents.filter(expiry_date__lt=timezone.now().date()).exists()

    @property
    def documents_expiring_soon(self):
        """Returns documents expiring in the next 30 days"""
        thirty_days = timezone.now().date() + timedelta(days=30)
        return self.documents.filter(
            expiry_date__lte=thirty_days, expiry_date__gte=timezone.now().date()
        )


class Document(models.Model):
    """Model representing worker documents"""

    DOCUMENT_TYPE_CHOICES = [
        ("RPTKA", "RPTKA (Rencana Penggunaan Tenaga Kerja Asing)"),
        ("IMTA", "IMTA (Izin Mempekerjakan Tenaga Asing)"),
        ("NOTIFIKASI", "Notifikasi"),
        ("VISA", "Visa"),
        ("KITAS", "KITAS (Kartu Izin Tinggal Terbatas)"),
        ("SKTT", "SKTT (Surat Keterangan Tempat Tinggal)"),
        ("PASSPORT", "Passport"),
    ]

    STATUS_CHOICES = [
        ("active", "Active"),
        ("expired", "Expired"),
        ("pending", "Pending Renewal"),
        ("processing", "Processing"),
    ]

    # Document Information
    type = models.CharField(max_length=20, choices=DOCUMENT_TYPE_CHOICES)
    number = models.CharField(max_length=100)
    issue_date = models.DateField()
    expiry_date = models.DateField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="active")

    # Relationships
    worker = models.ForeignKey(
        Worker, on_delete=models.CASCADE, related_name="documents"
    )

    # Additional Information
    issuing_authority = models.CharField(max_length=255, blank=True, null=True)
    notes = models.TextField(blank=True, null=True)

    # File attachment
    file = models.FileField(upload_to="documents/", blank=True, null=True)

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["expiry_date"]
        unique_together = ["type", "number", "worker"]

    def __str__(self):
        return f"{self.get_type_display()} - {self.number} ({self.worker.name})"

    def save(self, *args, **kwargs):
        # Auto-update status based on expiry date
        if self.expiry_date < timezone.now().date():
            self.status = "expired"
        elif self.status == "expired" and self.expiry_date >= timezone.now().date():
            self.status = "active"
        super().save(*args, **kwargs)

    @property
    def is_expired(self):
        return self.expiry_date < timezone.now().date()

    @property
    def days_until_expiry(self):
        delta = self.expiry_date - timezone.now().date()
        return delta.days

    @property
    def is_expiring_soon(self):
        """Returns True if document expires in the next 30 days"""
        return 0 <= self.days_until_expiry <= 30


class ExtensionProcess(models.Model):
    """Model representing document extension/renewal process"""

    STATUS_CHOICES = [
        ("draft", "Draft"),
        ("pending", "Pending Review"),
        ("approved", "Approved"),
        ("completed", "Completed"),
        ("rejected", "Rejected"),
        ("cancelled", "Cancelled"),
    ]

    # Relationships
    company = models.ForeignKey(
        Company, on_delete=models.CASCADE, related_name="extension_processes"
    )
    worker = models.ForeignKey(
        Worker, on_delete=models.CASCADE, related_name="extension_processes"
    )
    document = models.ForeignKey(
        Document, on_delete=models.CASCADE, related_name="extension_processes"
    )

    # Process Information
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="draft")
    submission_date = models.DateField(blank=True, null=True)
    approval_date = models.DateField(blank=True, null=True)
    completion_date = models.DateField(blank=True, null=True)

    # New document information after extension
    new_document_number = models.CharField(max_length=100, blank=True, null=True)
    new_issue_date = models.DateField(blank=True, null=True)
    new_expiry_date = models.DateField(blank=True, null=True)

    # Additional Information
    notes = models.TextField(blank=True, null=True)
    rejection_reason = models.TextField(blank=True, null=True)

    # Assigned staff
    assigned_to = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="assigned_extensions",
    )

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Extension Process"
        verbose_name_plural = "Extension Processes"

    def __str__(self):
        return f"{self.document.get_type_display()} Extension - {self.worker.name} ({self.get_status_display()})"

    @property
    def processing_days(self):
        """Calculate how many days the process has been ongoing"""
        if self.submission_date:
            end_date = self.completion_date or timezone.now().date()
            delta = end_date - self.submission_date
            return delta.days
        return 0
