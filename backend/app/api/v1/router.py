from fastapi import APIRouter
from app.api.v1.auth import router as auth_router
from app.api.v1.bookings import router as bookings_router
from app.api.v1.leads import router as leads_router
from app.api.v1.ai import router as ai_router
from app.api.v1.health import router as health_router
from app.api.v1.catalogue import router as catalogue_router
from app.api.v1.materials import router as materials_router
from app.api.v1.dynamic_forms import router as forms_router
from app.api.v1.location import router as location_router
from app.api.v1.qc import router as qc_router
from app.api.v1.pricing import router as pricing_router
from app.api.v1.retention import router as retention_router
from app.api.v1.finance import router as finance_router
from app.api.v1.payments import router as payments_router
from app.api.v1.invoices import router as invoices_router
from app.api.v1.files import router as files_router
from app.api.v1.notifications import router as notifications_router
from app.api.v1.trust_risk import router as trust_risk_router
from app.api.v1.admin import router as admin_router
from app.api.v1.communication import router as communication_router
from app.api.v1.disputes import router as disputes_router
from app.api.v1.documents import router as documents_router
from app.api.v1.b2b import router as b2b_router
from app.api.v1.vendor_b2c import router as vendor_b2c_router

api_v1_router = APIRouter(prefix="/api/v1")
api_v1_router.include_router(auth_router)
api_v1_router.include_router(bookings_router)
api_v1_router.include_router(leads_router)
api_v1_router.include_router(ai_router)
api_v1_router.include_router(health_router)
api_v1_router.include_router(catalogue_router)
api_v1_router.include_router(materials_router)
api_v1_router.include_router(forms_router)
api_v1_router.include_router(location_router)
api_v1_router.include_router(qc_router)
api_v1_router.include_router(pricing_router)
api_v1_router.include_router(retention_router)
api_v1_router.include_router(finance_router)
api_v1_router.include_router(payments_router)
api_v1_router.include_router(invoices_router)
api_v1_router.include_router(files_router)
api_v1_router.include_router(notifications_router)
api_v1_router.include_router(trust_risk_router)
api_v1_router.include_router(admin_router)
api_v1_router.include_router(communication_router)
api_v1_router.include_router(disputes_router)
api_v1_router.include_router(documents_router)
api_v1_router.include_router(b2b_router)
api_v1_router.include_router(vendor_b2c_router)
