from decimal import Decimal
from typing import Dict, Any, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.catalogue import PriceRule, ProductVariant
from app.models.b2c_dispatch import B2CMaterialSpec
from app.models.material_master import Material


class PricingEngine:
    """
    Authoritative Pricing, Valuation & Offer Engine.
    Evaluates indicative initial valuations and final QC-adjusted valuations based on configured DB specs & price rules.
    """

    CONDITION_MULTIPLIERS = {
        "LIKE_NEW": Decimal("1.15"),
        "GOOD": Decimal("1.00"),
        "FAIR": Decimal("0.85"),
        "POOR": Decimal("0.65"),
        "SCRAP": Decimal("0.55"),
        "DEAD": Decimal("0.40"),
    }

    @classmethod
    async def get_indicative_rate_from_db(
        cls, db: AsyncSession, material_code: str
    ) -> Optional[Dict[str, Any]]:
        if not material_code:
            return None
        spec = await db.get(B2CMaterialSpec, material_code.upper())
        if spec and spec.indicative_rate_min is not None and spec.indicative_rate_max is not None:
            return {
                "material_code": spec.material_code,
                "min_rate": float(spec.indicative_rate_min),
                "max_rate": float(spec.indicative_rate_max),
                "unit": spec.rate_unit,
            }
        return None

    @classmethod
    async def calculate_item_valuation(
        cls,
        db: AsyncSession,
        category_id: str,
        variant_name: str,
        declared_quantity: int,
        condition: str,
        override_base_price: Optional[Decimal] = None,
        material_code: Optional[str] = None,
    ) -> Dict[str, Any]:
        base_price = override_base_price
        rate_range = None

        if base_price is None and material_code:
            rate_info = await cls.get_indicative_rate_from_db(db, material_code)
            if rate_info:
                rate_range = (rate_info["min_rate"], rate_info["max_rate"])
                base_price = Decimal(str((rate_info["min_rate"] + rate_info["max_rate"]) / 2.0))

        if base_price is None and category_id:
            pv_res = await db.execute(
                select(ProductVariant).where(ProductVariant.name.ilike(f"%{variant_name}%")).limit(1)
            )
            pv = pv_res.scalar_one_or_none()
            if pv and getattr(pv, "base_price", None) is not None:
                base_price = Decimal(str(pv.base_price))

        if base_price is None:
            return {
                "category_id": category_id,
                "variant_name": variant_name,
                "quantity": declared_quantity,
                "condition": condition,
                "pricing_available": False,
                "base_price": None,
                "condition_multiplier": float(cls.CONDITION_MULTIPLIERS.get(condition.upper(), Decimal("1.00"))),
                "unit_price": None,
                "total_price": None,
                "indicative_only": True,
                "note": "Indicative catalog pricing unavailable; physical doorstep inspection determines offer.",
            }

        multiplier = cls.CONDITION_MULTIPLIERS.get(condition.upper(), Decimal("1.00"))
        unit_price = base_price * multiplier
        total_price = unit_price * Decimal(declared_quantity)

        return {
            "category_id": category_id,
            "variant_name": variant_name,
            "quantity": declared_quantity,
            "condition": condition,
            "pricing_available": True,
            "base_price": float(base_price),
            "condition_multiplier": float(multiplier),
            "unit_price": float(unit_price),
            "total_price": float(total_price),
            "indicative_range": [
                round(rate_range[0] * float(multiplier) * declared_quantity, 2),
                round(rate_range[1] * float(multiplier) * declared_quantity, 2),
            ]
            if rate_range
            else None,
            "indicative_only": True,
        }
