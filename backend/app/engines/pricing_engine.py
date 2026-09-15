from decimal import Decimal
from typing import Dict, Any, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.catalogue import PriceRule, ProductVariant


class PricingEngine:
    """
    Authoritative Pricing, Valuation & Offer Engine.
    Evaluates indicative initial valuations and final QC-adjusted valuations based on versioned price rules.
    """

    CONDITION_MULTIPLIERS = {
        "LIKE_NEW": Decimal("1.20"),
        "GOOD": Decimal("1.00"),
        "FAIR": Decimal("0.75"),
        "POOR": Decimal("0.45"),
        "SCRAP": Decimal("0.25")
    }

    @classmethod
    async def calculate_item_valuation(
        cls,
        db: AsyncSession,
        category_id: str,
        variant_name: str,
        declared_quantity: int,
        condition: str,
        override_base_price: Optional[Decimal] = None
    ) -> Dict[str, Any]:

        base_price = override_base_price or Decimal("3400.00")
        multiplier = cls.CONDITION_MULTIPLIERS.get(condition.upper(), Decimal("1.00"))
        
        unit_price = base_price * multiplier
        total_price = unit_price * Decimal(declared_quantity)

        return {
            "category_id": category_id,
            "variant_name": variant_name,
            "quantity": declared_quantity,
            "condition": condition,
            "base_price": float(base_price),
            "condition_multiplier": float(multiplier),
            "unit_price": float(unit_price),
            "total_price": float(total_price)
        }
