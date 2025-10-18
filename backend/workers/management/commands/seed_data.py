from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from django.utils import timezone
from datetime import timedelta
import random
from workers.models import Company, Worker, Document, ExtensionProcess


class Command(BaseCommand):
    help = "Seed database with sample data for testing"

    def add_arguments(self, parser):
        parser.add_argument(
            "--clear",
            action="store_true",
            help="Clear existing data before seeding",
        )

    def handle(self, *args, **options):
        if options["clear"]:
            self.stdout.write(self.style.WARNING("Clearing existing data..."))
            ExtensionProcess.objects.all().delete()
            Document.objects.all().delete()
            Worker.objects.all().delete()
            Company.objects.all().delete()
            User.objects.filter(is_superuser=False).delete()
            self.stdout.write(self.style.SUCCESS("✓ Data cleared"))

        self.stdout.write(self.style.SUCCESS("\n=== Seeding Database ===\n"))

        # Create admin user
        admin_user, created = User.objects.get_or_create(
            username="admin",
            defaults={
                "email": "admin@tkadashboard.com",
                "is_staff": True,
                "is_superuser": True,
            },
        )
        if created:
            admin_user.set_password("admin123")
            admin_user.save()
            self.stdout.write(
                self.style.SUCCESS("✓ Admin user created (admin/admin123)")
            )
        else:
            self.stdout.write(self.style.WARNING("⚠ Admin user already exists"))

        # Create client users
        client_users = []
        for i in range(1, 4):
            user, created = User.objects.get_or_create(
                username=f"client{i}",
                defaults={
                    "email": f"client{i}@company.com",
                    "is_staff": False,
                    "first_name": f"Client",
                    "last_name": f"{i}",
                },
            )
            if created:
                user.set_password("client123")
                user.save()
                self.stdout.write(
                    self.style.SUCCESS(f"✓ Client user created (client{i}/client123)")
                )
            client_users.append(user)

        # Create companies
        companies_data = [
            {
                "name": "PT Industri Manufaktur Indonesia",
                "industry": "manufacturing",
                "address": "Jl. Industri No. 123, Jakarta Utara",
                "contact_person": "Budi Santoso",
                "contact_email": "budi@manufaktur.co.id",
                "contact_phone": "+62-21-1234567",
            },
            {
                "name": "PT Konstruksi Pembangunan",
                "industry": "construction",
                "address": "Jl. Pembangunan No. 456, Surabaya",
                "contact_person": "Siti Rahma",
                "contact_email": "siti@konstruksi.co.id",
                "contact_phone": "+62-31-7654321",
            },
            {
                "name": "PT Teknologi Digital Nusantara",
                "industry": "technology",
                "address": "Jl. Tech Valley No. 789, Bandung",
                "contact_person": "Ahmad Rizki",
                "contact_email": "ahmad@techdigital.co.id",
                "contact_phone": "+62-22-9876543",
            },
            {
                "name": "PT Mining Resources International",
                "industry": "mining",
                "address": "Jl. Pertambangan No. 321, Balikpapan",
                "contact_person": "Dewi Lestari",
                "contact_email": "dewi@mining.co.id",
                "contact_phone": "+62-542-123456",
            },
            {
                "name": "PT Healthcare Services Indonesia",
                "industry": "healthcare",
                "address": "Jl. Kesehatan No. 555, Medan",
                "contact_person": "Dr. Andi Wijaya",
                "contact_email": "andi@healthcare.co.id",
                "contact_phone": "+62-61-654321",
            },
        ]

        companies = []
        for idx, company_data in enumerate(companies_data):
            company, created = Company.objects.get_or_create(
                name=company_data["name"], defaults=company_data
            )

            # Assign user to company (OneToOne relationship)
            # First 3 companies get client users, last 2 are admin-only
            if idx < 3 and idx < len(client_users):
                if not hasattr(company, "user") or company.user is None:
                    company.user = client_users[idx]
                    company.save()

            companies.append(company)
            if created:
                self.stdout.write(
                    self.style.SUCCESS(f"✓ Created company: {company.name}")
                )

        # Create workers
        nationalities = [
            "China",
            "Japan",
            "South Korea",
            "India",
            "Philippines",
            "Thailand",
            "Singapore",
            "Malaysia",
        ]
        positions = [
            "Technical Supervisor",
            "Project Manager",
            "Senior Engineer",
            "Quality Control Manager",
            "Production Manager",
            "IT Specialist",
            "Marketing Director",
            "Finance Manager",
        ]

        first_names = [
            "Li",
            "Wang",
            "Chen",
            "Tanaka",
            "Sato",
            "Kim",
            "Park",
            "Raj",
            "Maria",
            "John",
        ]
        last_names = [
            "Wei",
            "Zhang",
            "Yamamoto",
            "Lee",
            "Singh",
            "Garcia",
            "Smith",
            "Johnson",
        ]

        workers = []
        for i in range(50):
            company = random.choice(companies)
            name = f"{random.choice(first_names)} {random.choice(last_names)}"
            passport_number = f"P{random.randint(10000000, 99999999)}"
            nationality = random.choice(nationalities)
            position = random.choice(positions)
            date_of_birth = timezone.now().date() - timedelta(
                days=random.randint(9000, 20000)
            )
            join_date = timezone.now().date() - timedelta(days=random.randint(30, 1000))
            gender = random.choice(["M", "F"])
            is_active = random.choice([True, True, True, False])  # 75% active

            worker, created = Worker.objects.get_or_create(
                passport_number=passport_number,
                defaults={
                    "name": name,
                    "nationality": nationality,
                    "date_of_birth": date_of_birth,
                    "gender": gender,
                    "company": company,
                    "position": position,
                    "join_date": join_date,
                    "is_active": is_active,
                    "phone": f"+62-8{random.randint(10000000, 99999999)}",
                    "email": f"{name.lower().replace(' ', '.')}@email.com",
                },
            )
            workers.append(worker)

        self.stdout.write(self.style.SUCCESS(f"✓ Created {len(workers)} workers"))

        # Create documents
        doc_types = ["RPTKA", "IMTA", "VISA", "KITAS", "SKTT", "PASSPORT"]
        statuses = ["active", "expired", "pending", "processing"]

        documents = []
        for worker in workers:
            # Each worker gets 3-6 different document types
            num_docs = random.randint(3, 6)
            selected_types = random.sample(doc_types, num_docs)

            for doc_type in selected_types:
                # Some documents are expired, some are expiring soon, some are valid
                days_offset = random.choice(
                    [
                        random.randint(-90, -1),  # Expired
                        random.randint(1, 30),  # Expiring very soon
                        random.randint(31, 60),  # Expiring soon
                        random.randint(61, 90),  # Expiring in 2-3 months
                        random.randint(91, 365),  # Valid for months
                    ]
                )

                expiry_date = timezone.now().date() + timedelta(days=days_offset)
                issue_date = expiry_date - timedelta(days=365)  # 1 year validity

                # Determine status based on expiry date
                if expiry_date < timezone.now().date():
                    status = "expired"
                else:
                    status = random.choice(["active", "active", "active", "pending"])

                document = Document.objects.create(
                    type=doc_type,
                    number=f"{doc_type[:3]}-{random.randint(100000, 999999)}",
                    issue_date=issue_date,
                    expiry_date=expiry_date,
                    status=status,
                    worker=worker,
                    issuing_authority=f"Immigration Office - {random.choice(['Jakarta', 'Surabaya', 'Bandung', 'Medan'])}",
                )
                documents.append(document)

        self.stdout.write(self.style.SUCCESS(f"✓ Created {len(documents)} documents"))

        # Create extension processes
        # Select some documents that are expiring or expired
        documents_needing_extension = [
            doc for doc in documents if doc.days_until_expiry <= 60 or doc.is_expired
        ]

        extension_statuses = ["draft", "pending", "approved", "completed", "rejected"]

        extensions = []
        for i in range(min(30, len(documents_needing_extension))):
            document = documents_needing_extension[i]
            status = random.choice(extension_statuses)

            extension_data = {
                "company": document.worker.company,
                "worker": document.worker,
                "document": document,
                "status": status,
                "notes": f"Extension request for {document.get_type_display()}",
            }

            if status in ["pending", "approved", "completed", "rejected"]:
                extension_data["submission_date"] = timezone.now().date() - timedelta(
                    days=random.randint(1, 30)
                )
                extension_data["assigned_to"] = admin_user

            if status in ["approved", "completed"]:
                extension_data["approval_date"] = extension_data[
                    "submission_date"
                ] + timedelta(days=random.randint(1, 7))

            if status == "completed":
                extension_data["completion_date"] = extension_data[
                    "approval_date"
                ] + timedelta(days=random.randint(1, 14))
                extension_data["new_document_number"] = (
                    f"{document.type[:3]}-NEW-{random.randint(100000, 999999)}"
                )
                extension_data["new_issue_date"] = extension_data["completion_date"]
                extension_data["new_expiry_date"] = extension_data[
                    "new_issue_date"
                ] + timedelta(days=365)

            if status == "rejected":
                extension_data["rejection_reason"] = random.choice(
                    [
                        "Incomplete documentation",
                        "Document authenticity verification failed",
                        "Worker visa status issue",
                        "Company quota exceeded",
                    ]
                )

            extension = ExtensionProcess.objects.create(**extension_data)
            extensions.append(extension)

        self.stdout.write(
            self.style.SUCCESS(f"✓ Created {len(extensions)} extension processes")
        )

        # Summary
        self.stdout.write(self.style.SUCCESS("\n=== SEEDING COMPLETE ==="))
        self.stdout.write(f"Companies: {Company.objects.count()}")
        self.stdout.write(f"Workers: {Worker.objects.count()}")
        self.stdout.write(f"Documents: {Document.objects.count()}")
        self.stdout.write(
            f"  - Expired: {Document.objects.filter(expiry_date__lt=timezone.now().date()).count()}"
        )
        self.stdout.write(
            f"  - Expiring in 30 days: {Document.objects.filter(expiry_date__gte=timezone.now().date(), expiry_date__lte=timezone.now().date() + timedelta(days=30)).count()}"
        )
        self.stdout.write(f"Extension Processes: {ExtensionProcess.objects.count()}")

        self.stdout.write(
            self.style.SUCCESS(
                "\n✓ Sample data seeded successfully!\n"
                "\nLogin credentials:\n"
                "  Admin: admin / admin123\n"
                "  Client 1: client1 / client123\n"
                "  Client 2: client2 / client123\n"
                "  Client 3: client3 / client123\n"
            )
        )
