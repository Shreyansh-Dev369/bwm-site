from typing import Optional, List, Dict, Any
from decimal import Decimal
from datetime import datetime
from pydantic import BaseModel, Field


class MaterialAliasSchema(BaseModel):
    alias: str
    alias_type: str = "CUSTOMER"
    language: str = "en"
    is_primary: bool = False


class MaterialAILabelSchema(BaseModel):
    label: str
    model_version: str = "bwm-vision-v1"
    confidence_weight: float = 1.0


class MaterialCompositionSchema(BaseModel):
    component_material_code: Optional[str] = None
    component_name: str
    percentage_min: float = 0.0
    percentage_max: float = 100.0
    is_recoverable: bool = True
    recovery_method: Optional[str] = None


class MaterialAttributeSchema(BaseModel):
    attribute_key: str
    attribute_label: str
    attribute_type: str = "text"
    options: Optional[Dict[str, Any]] = None
    required: bool = False
    display_order: int = 0


class MaterialComplianceRuleSchema(BaseModel):
    rule_type: str
    rule_code: str
    description: Optional[str] = None
    required_licenses: Optional[Dict[str, Any]] = None
    is_mandatory: bool = True


class MaterialVariantSchema(BaseModel):
    id: str
    variant_code: str
    variant_name: str
    description: Optional[str] = None
    base_rate: Decimal


class MaterialSummaryResponse(BaseModel):
    id: str
    material_code: str
    category_id: str
    category_code: str
    category_name: str
    subcategory_id: Optional[str] = None
    subcategory_name: Optional[str] = None
    name: str
    display_name: str
    description: Optional[str] = None
    unit: str = "unit"
    hazard_class: Optional[str] = None
    b2c_enabled: bool = True
    b2b_enabled: bool = True
    aliases_count: int = 0


class MaterialDetailResponse(BaseModel):
    id: str
    material_code: str
    category_id: str
    category_code: str
    category_name: str
    subcategory_id: Optional[str] = None
    subcategory_code: Optional[str] = None
    subcategory_name: Optional[str] = None
    name: str
    display_name: str
    description: Optional[str] = None
    unit: str = "unit"
    parent_material_id: Optional[str] = None
    condition_schema: Optional[Dict[str, Any]] = None
    hazard_class: Optional[str] = None
    compliance_class: Optional[str] = None
    b2c_enabled: bool = True
    b2b_enabled: bool = True
    ai_enabled: bool = True
    human_review_required: bool = False
    is_active: bool = True
    version: int = 1
    aliases: List[MaterialAliasSchema] = []
    ai_labels: List[MaterialAILabelSchema] = []
    compositions: List[MaterialCompositionSchema] = []
    attributes: List[MaterialAttributeSchema] = []
    compliance_rules: List[MaterialComplianceRuleSchema] = []
    variants: List[MaterialVariantSchema] = []


class SubcategoryTreeItem(BaseModel):
    id: str
    code: str
    name: str
    description: Optional[str] = None
    materials_count: int = 0


class CategoryTreeItem(BaseModel):
    id: str
    code: str
    name: str
    description: Optional[str] = None
    icon: Optional[str] = None
    b2c_enabled: bool = True
    b2b_enabled: bool = True
    subcategories: List[SubcategoryTreeItem] = []
    materials_count: int = 0


class MaterialSearchResult(BaseModel):
    material_code: str
    display_name: str
    category_code: str
    category_name: str
    match_type: str  # EXACT_CODE, NAME, ALIAS, AI_LABEL
    matched_text: str
    confidence: float = 1.0


class MaterialStatsResponse(BaseModel):
    total_categories: int
    total_subcategories: int
    total_materials: int
    total_aliases: int
    total_ai_labels: int
    total_compositions: int
    b2c_materials_count: int
    b2b_materials_count: int
