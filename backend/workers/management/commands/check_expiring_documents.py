from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta
from workers.models import Document


class Command(BaseCommand):
    help = "Check for expiring documents and display reminders"

    def add_arguments(self, parser):
        parser.add_argument(
            "--days",
            type=int,
            default=30,
            help="Number of days to check ahead (default: 30)",
        )
        parser.add_argument(
            "--update-status",
            action="store_true",
            help="Update expired documents status",
        )

    def handle(self, *args, **options):
        days = options["days"]
        update_status = options["update_status"]
        today = timezone.now().date()
        target_date = today + timedelta(days=days)

        self.stdout.write(
            self.style.SUCCESS(
                f"\n=== Checking documents expiring in the next {days} days ===\n"
            )
        )

        # Check expired documents
        expired_docs = Document.objects.filter(expiry_date__lt=today).select_related(
            "worker", "worker__company"
        )

        if expired_docs.exists():
            self.stdout.write(
                self.style.ERROR(f"\n⚠️  EXPIRED DOCUMENTS ({expired_docs.count()}):")
            )
            for doc in expired_docs:
                days_expired = (today - doc.expiry_date).days
                self.stdout.write(
                    self.style.ERROR(
                        f"  - {doc.get_type_display()} | {doc.number} | "
                        f"{doc.worker.name} ({doc.worker.company.name}) | "
                        f"Expired {days_expired} days ago"
                    )
                )
                if update_status and doc.status != "expired":
                    doc.status = "expired"
                    doc.save()
                    self.stdout.write(
                        self.style.WARNING(f"    → Status updated to expired")
                    )

        # Check documents expiring soon
        expiring_docs = (
            Document.objects.filter(
                expiry_date__gte=today, expiry_date__lte=target_date, status="active"
            )
            .select_related("worker", "worker__company")
            .order_by("expiry_date")
        )

        if expiring_docs.exists():
            self.stdout.write(
                self.style.WARNING(f"\n📅 EXPIRING SOON ({expiring_docs.count()}):")
            )
            for doc in expiring_docs:
                days_remaining = (doc.expiry_date - today).days
                urgency_level = (
                    "🔴"
                    if days_remaining <= 7
                    else "🟡"
                    if days_remaining <= 15
                    else "🟢"
                )
                self.stdout.write(
                    self.style.WARNING(
                        f"  {urgency_level} {doc.get_type_display()} | {doc.number} | "
                        f"{doc.worker.name} ({doc.worker.company.name}) | "
                        f"{days_remaining} days remaining"
                    )
                )

        # Summary by company
        self.stdout.write(self.style.SUCCESS(f"\n=== SUMMARY BY COMPANY ==="))

        from django.db.models import Count, Q

        companies_with_issues = (
            Document.objects.filter(
                Q(expiry_date__lt=today)
                | Q(expiry_date__lte=target_date, expiry_date__gte=today)
            )
            .values("worker__company__name")
            .annotate(
                expired=Count("id", filter=Q(expiry_date__lt=today)),
                expiring=Count(
                    "id", filter=Q(expiry_date__gte=today, expiry_date__lte=target_date)
                ),
            )
            .order_by("-expired", "-expiring")
        )

        if companies_with_issues:
            for item in companies_with_issues:
                company_name = item["worker__company__name"]
                expired_count = item["expired"]
                expiring_count = item["expiring"]
                self.stdout.write(
                    f"  • {company_name}: "
                    f"{expired_count} expired, {expiring_count} expiring soon"
                )
        else:
            self.stdout.write(self.style.SUCCESS("  ✓ All documents are valid!"))

        # Summary by document type
        self.stdout.write(self.style.SUCCESS(f"\n=== SUMMARY BY DOCUMENT TYPE ==="))

        doc_types_with_issues = (
            Document.objects.filter(
                Q(expiry_date__lt=today)
                | Q(expiry_date__lte=target_date, expiry_date__gte=today)
            )
            .values("type")
            .annotate(
                expired=Count("id", filter=Q(expiry_date__lt=today)),
                expiring=Count(
                    "id", filter=Q(expiry_date__gte=today, expiry_date__lte=target_date)
                ),
            )
            .order_by("-expired", "-expiring")
        )

        if doc_types_with_issues:
            for item in doc_types_with_issues:
                doc_type = dict(Document.DOCUMENT_TYPE_CHOICES).get(
                    item["type"], item["type"]
                )
                expired_count = item["expired"]
                expiring_count = item["expiring"]
                self.stdout.write(
                    f"  • {doc_type}: "
                    f"{expired_count} expired, {expiring_count} expiring soon"
                )

        self.stdout.write(
            self.style.SUCCESS(f"\n=== Check completed at {timezone.now()} ===\n")
        )

        # Return status code
        if expired_docs.exists() or expiring_docs.exists():
            return 1  # Exit with warning code
        return 0  # Exit successfully
