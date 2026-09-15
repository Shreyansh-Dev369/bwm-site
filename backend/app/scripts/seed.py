import asyncio
from decimal import Decimal
from datetime import datetime, timedelta, timezone
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import AsyncSessionLocal, async_engine, Base
from app.models.user import User, Customer, CustomerBusiness, Address
from app.models.vendor import Vendor
from app.models.catalogue import Category, Subcategory, Product, ProductVariant, PriceRule, DynamicForm
from app.models.booking import Booking, BookingItem, BookingStatusHistory
from app.models.lead import Lead, LeadRecipient
from app.models.wallet import VendorWallet, WalletTransaction, WalletHold


async def seed_database():
    async with async_engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as session:
        # 1. Users & Customers
        aarav = User(
            id="USR_AARAV_1001",
            public_id="USR-1001",
            mobile="+91 98765 41001",
            email="aarav@demo.bwmgroup.in",
            name="Aarav Mehta",
            user_type="CUSTOMER",
            active_role="CUSTOMER_INDIVIDUAL"
        )
        session.add(aarav)

        atlas = User(
            id="USR_ATLAS_CORPORATE",
            public_id="USR-2099",
            mobile="+91 98765 42099",
            email="facilities@atlasoffices.in",
            name="Atlas Offices India Pvt Ltd",
            user_type="CUSTOMER",
            active_role="CUSTOMER_BUSINESS"
        )
        session.add(atlas)

        # 2. Vendors
        metro_vendor_user = User(
            id="USR_METRO_VEND",
            public_id="VEND-2003",
            mobile="+91 98765 43003",
            email="gaurav@metroscrap.in",
            name="Metro Scrap Pickups",
            user_type="VENDOR",
            active_role="VENDOR_B2C"
        )
        session.add(metro_vendor_user)

        metro_vendor = Vendor(
            id="VEND_METRO_2003",
            user_id=metro_vendor_user.id,
            vendor_type="B2C",
            legal_name="Metro Scrap Pickups LLP",
            display_name="Metro Scrap Pickups (Gaurav Reddy)",
            approval_status="APPROVED",
            operational_status="ACTIVE",
            online_status="ONLINE",
            trust_score=96.0,
            performance_score=94.0,
            capacity=15,
            current_load=2
        )
        session.add(metro_vendor)

        metro_wallet = VendorWallet(
            vendor_id=metro_vendor.id,
            available_balance=Decimal("418000.00"),
            blocked_balance=Decimal("82000.00"),
            pending_commission=Decimal("12400.00"),
            total_earned=Decimal("1480000.00")
        )
        session.add(metro_wallet)

        apex_vendor_user = User(
            id="USR_APEX_VEND",
            public_id="VEND-2001",
            mobile="+91 98765 43210",
            email="rohan@apexewaste.in",
            name="Apex E-Waste Recyclers",
            user_type="VENDOR",
            active_role="VENDOR_B2B"
        )
        session.add(apex_vendor_user)

        apex_vendor = Vendor(
            id="VEND_APEX_2001",
            user_id=apex_vendor_user.id,
            vendor_type="B2B",
            legal_name="Apex E-Waste Recyclers Pvt Ltd",
            display_name="Apex E-Waste Recyclers (Rohan Sharma)",
            approval_status="APPROVED",
            operational_status="ACTIVE",
            online_status="ONLINE",
            trust_score=98.0,
            performance_score=97.0,
            capacity=50,
            current_load=5
        )
        session.add(apex_vendor)

        apex_wallet = VendorWallet(
            vendor_id=apex_vendor.id,
            available_balance=Decimal("1250000.00"),
            blocked_balance=Decimal("150000.00"),
            pending_commission=Decimal("45000.00"),
            total_earned=Decimal("5800000.00")
        )
        session.add(apex_wallet)

        # 3. All 8 Categories & Subcategories
        categories_data = [
            ("CAT_EWASTE", "EWASTE", "E-Waste & IT Assets", "Laptops, smartphones, servers, monitors", "laptop"),
            ("CAT_BATTERY", "BATTERY", "Used Batteries", "Lead-acid, Li-ion, Industrial Battery Banks", "battery"),
            ("CAT_FERROUS", "FERROUS", "Ferrous Scrap", "HMS1, HMS2, Cast Iron, Structural Steel", "anvil"),
            ("CAT_NONFERROUS", "NONFERROUS", "Non-Ferrous Metals", "Copper, Aluminum, Brass, Lead", "sparkles"),
            ("CAT_PAPER", "PAPER", "Paper & Packaging", "Corrugated boxes, office paper, duplex board", "file-text"),
            ("CAT_PLASTIC", "PLASTIC", "Plastics & Polymers", "PET bottles, HDPE drums, PP rigid", "box"),
            ("CAT_HAZARDOUS", "HAZARDOUS", "Hazardous Chemical Scrap", "Class 3 flammable, Class 8 corrosive, chemical drums", "alert-triangle"),
            ("CAT_ITAD", "ITAD", "Corporate ITAD Decommissioning", "Bulk enterprise IT asset liquidations", "server")
        ]

        for cat_id, code, name, desc, icon in categories_data:
            c = Category(
                id=cat_id,
                code=code,
                name=name,
                description=desc,
                icon=icon,
                photo_required=True,
                accepted_rules=["Clean materials", "Original casing intact"],
                rejected_rules=["Bio-hazard contamination", "Radioactive substances"],
                category_metadata={"prohibited_items": ["Explosives", "Pressurized gas tanks"]},
                customer_fields=[
                    {"field_id": "declared_quantity", "label": "Quantity / Weight", "type": "number", "required": True, "min_value": 1},
                    {"field_id": "declared_condition", "label": "Condition Grade", "type": "select", "options": ["LIKE_NEW", "GOOD", "FAIR", "POOR", "SCRAP"], "required": True},
                    {"field_id": "photos", "label": "Upload Material Photos", "type": "file", "required": True}
                ]
            )
            session.add(c)

        # 4. Products & Variants
        ewaste_prod = Product(id="PROD_LAPTOP", category_id="CAT_EWASTE", name="Laptop", unit="unit")
        session.add(ewaste_prod)
        laptop_var = ProductVariant(id="VAR_LAPTOP_I5", product_id=ewaste_prod.id, variant_name="Intel i5 / 8GB RAM", base_rate=Decimal("3400.00"))
        session.add(laptop_var)

        # 5. Bookings
        booking_1 = Booking(
            id="BK-98214",
            booking_number="BM-98214",
            customer_id=aarav.id,
            customer_name="Aarav Mehta",
            customer_phone="+91 98765 41001",
            customer_email="aarav@demo.bwmgroup.in",
            customer_type="INDIVIDUAL",
            commercial_model="BWM_PURCHASE",
            assigned_vendor_id=metro_vendor.id,
            assigned_vendor_name="Metro Scrap Pickups (Gaurav Reddy)",
            assigned_vendor_phone="+91 98765 43003",
            status="VENDOR_EN_ROUTE",
            scheduled_date="2026-09-10",
            scheduled_slot="10:30 AM - 12:30 PM",
            pickup_address_json={
                "line1": "Flat 402, Sunshine Heights, Marol",
                "city": "Mumbai",
                "state": "Maharashtra",
                "pincode": "400059"
            },
            pincode="400059",
            lat=19.1176,
            lng=72.8804,
            estimated_value=Decimal("8000.00"),
            arrival_otp="4819",
            payment_status="UNPAID"
        )
        session.add(booking_1)

        item_1 = BookingItem(
            booking_id=booking_1.id,
            category_id="CAT_EWASTE",
            category_name="E-Waste & IT Assets",
            product_name="Laptop",
            variant_name="Intel i5 / 8GB RAM",
            declared_quantity=2,
            declared_condition="GOOD",
            estimated_unit_price=Decimal("3400.00"),
            estimated_total_price=Decimal("6800.00"),
            photos=["/demo-laptop-1.jpg"],
            brand="Dell",
            model="Inspiron 15"
        )
        session.add(item_1)

        history_1 = BookingStatusHistory(
            booking_id=booking_1.id,
            from_status="CREATED",
            to_status="VENDOR_EN_ROUTE",
            changed_by="Gaurav Reddy",
            changed_by_role="VENDOR_B2C",
            reason="Driver en route to pickup location"
        )
        session.add(history_1)

        # 6. Lead
        lead_1 = Lead(
            id="LEAD-98214",
            booking_id=booking_1.id,
            booking_number=booking_1.booking_number,
            category_summary="2x Laptops, 1x Smartphone",
            area_name="Marol, Andheri East, Mumbai",
            pincode="400059",
            approx_distance_km=3.2,
            scheduled_date="2026-09-10",
            scheduled_slot="10:30 AM - 12:30 PM",
            estimated_value=Decimal("8000.00"),
            lead_fee=Decimal("250.00"),
            status="ACCEPTED",
            accepted_vendor_id=metro_vendor.id,
            expires_at=datetime.now(timezone.utc) + timedelta(minutes=120)
        )
        session.add(lead_1)

        rec_1 = LeadRecipient(
            lead_id=lead_1.id,
            vendor_id=metro_vendor.id,
            vendor_name="Metro Scrap Pickups",
            status="ACCEPTED"
        )
        session.add(rec_1)

        await session.commit()
        print("Complete BWM production database seed populated successfully!")


if __name__ == "__main__":
    asyncio.run(seed_database())
