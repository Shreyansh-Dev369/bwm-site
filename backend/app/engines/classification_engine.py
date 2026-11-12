from decimal import Decimal
from typing import Dict, Any, List, Optional


class ClassificationEngine:
    """Deterministic classification with B2B pause guardrails."""

    @staticmethod
    def classify_active_b2c(
        category_code: str,
        total_estimated_value: Decimal,
        total_weight_kg: float,
        total_items_count: int,
        customer_type: str = "INDIVIDUAL",
        is_hazardous: bool = False,
        b2b_enabled: bool = False,
    ) -> dict:
        """
        Marketplace classification entry point that obeys B2B pause configuration.
        When b2b_enabled is False, individual requests are NEVER routed to B2B pools.
        """
        base = ClassificationEngine.classify(
            category_code=category_code,
            total_estimated_value=total_estimated_value,
            total_weight_kg=total_weight_kg,
            total_items_count=total_items_count,
            customer_type=customer_type,
            is_hazardous=is_hazardous,
        )
        if b2b_enabled:
            base["b2b_routing_paused"] = False
            base["specialist_blocked"] = False
            return base

        # Active B2C-only phase: never route individual customers into B2B vendor pools
        signals = list(base.get("classification_signals", []))
        if is_hazardous:
            signals.append("B2B_PAUSED_HAZARDOUS_SPECIALIST_ONLY")
            return {
                "transaction_class": "RESTRICTED",
                "target_vendor_pool": "NONE",
                "required_capabilities": base.get("required_capabilities", []),
                "classification_signals": signals,
                "b2b_routing_paused": True,
                "specialist_blocked": True,
                "specialist_notice": "Hazardous or restricted materials are blocked from ordinary B2C pickups.",
            }

        signals.append("ACTIVE_B2C_MARKETPLACE_MODE")
        return {
            "transaction_class": "B2C",
            "target_vendor_pool": "B2C",
            "required_capabilities": ["BASIC_PICKUP"],
            "classification_signals": signals,
            "b2b_routing_paused": True,
            "specialist_blocked": False,
        }
    """
    Authoritative deterministic BWM classification pipeline.
    Combines material category, quantity, weight, value, complexity, location, and customer context.
    AI/vision recommendations are validated by this deterministic engine.
    """
    DEFAULT_B2B_VALUE_THRESHOLD = Decimal("50000.00")
    DEFAULT_B2B_WEIGHT_THRESHOLD_KG = 500.0
    DEFAULT_B2B_ITEM_COUNT_THRESHOLD = 20

    @classmethod
    def classify(
        cls,
        category_code: str,
        total_estimated_value: Decimal,
        total_weight_kg: float,
        total_items_count: int,
        customer_type: str = "INDIVIDUAL",
        is_corporate_lot: bool = False,
        requires_dismantling: bool = False,
        is_hazardous: bool = False,
        config: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:

        b2b_val_limit = Decimal(str(config.get("b2b_value_threshold", cls.DEFAULT_B2B_VALUE_THRESHOLD))) if config else cls.DEFAULT_B2B_VALUE_THRESHOLD
        b2b_weight_limit = float(config.get("b2b_weight_threshold_kg", cls.DEFAULT_B2B_WEIGHT_THRESHOLD_KG)) if config else cls.DEFAULT_B2B_WEIGHT_THRESHOLD_KG
        b2b_item_limit = int(config.get("b2b_item_count_threshold", cls.DEFAULT_B2B_ITEM_COUNT_THRESHOLD)) if config else cls.DEFAULT_B2B_ITEM_COUNT_THRESHOLD

        signals = []
        is_b2b = False

        if customer_type == "BUSINESS":
            is_b2b = True
            signals.append("CUSTOMER_TYPE_BUSINESS")

        if is_corporate_lot:
            is_b2b = True
            signals.append("CORPORATE_LOT_BIDDING")

        if total_estimated_value >= b2b_val_limit:
            is_b2b = True
            signals.append(f"VALUE_EXCEEDS_THRESHOLD (₹{total_estimated_value:.2f} >= ₹{b2b_val_limit:.2f})")

        if total_weight_kg >= b2b_weight_limit:
            is_b2b = True
            signals.append(f"WEIGHT_EXCEEDS_THRESHOLD ({total_weight_kg}kg >= {b2b_weight_limit}kg)")

        if total_items_count >= b2b_item_limit:
            is_b2b = True
            signals.append(f"ITEMS_EXCEED_THRESHOLD ({total_items_count} items >= {b2b_item_limit})")

        if category_code in ("HAZARDOUS", "ITAD") or is_hazardous or requires_dismantling:
            is_b2b = True
            signals.append("SPECIALIZED_COMPLEXITY_OR_HAZARDOUS")

        vendor_pool = "B2B" if is_b2b else "B2C"

        # Determine required vendor capabilities
        capabilities = ["BASIC_PICKUP"]
        if is_b2b:
            capabilities.append("COMMERCIAL_TRANSPORT")
        if requires_dismantling:
            capabilities.append("DISMANTLING_EXPERT")
        if is_hazardous or category_code == "HAZARDOUS":
            capabilities.append("MPCB_HAZARDOUS_LICENSED")
        if category_code in ("EWASTE", "ITAD"):
            capabilities.append("CPCB_EWASTE_AUTHORIZATION")

        # Determine required QC template
        qc_template_id = f"QC_TEMPLATE_{category_code.upper()}"

        return {
            "transaction_class": vendor_pool,
            "target_vendor_pool": vendor_pool,
            "required_capabilities": capabilities,
            "required_qc_template": qc_template_id,
            "complexity_level": "HIGH" if is_b2b else "STANDARD",
            "classification_signals": signals,
            "version": "1.0"
        }
