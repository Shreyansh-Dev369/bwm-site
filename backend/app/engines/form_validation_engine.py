import re
from typing import Dict, Any, List, Tuple
from app.core.exceptions import ValidationError


class DynamicFormValidationEngine:
    @staticmethod
    def validate_submission(form_schema: Dict[str, Any], submission_data: Dict[str, Any]) -> Tuple[bool, List[str]]:
        """
        Authoritative server-side dynamic form validation.
        Validates required fields, data types, numeric bounds, regex rules, conditional fields, and file upload requirements.
        """
        errors = []
        fields = form_schema.get("fields", [])

        for field in fields:
            field_id = field.get("field_id")
            label = field.get("label", field_id)
            field_type = field.get("type", "text")
            required = field.get("required", False)
            conditional_rule = field.get("conditional_show")

            # Evaluate conditional visibility
            if conditional_rule:
                parent_field = conditional_rule.get("field_id")
                expected_val = conditional_rule.get("value")
                parent_actual_val = submission_data.get(parent_field)
                if parent_actual_val != expected_val:
                    # Field is conditionally hidden, skip validation
                    continue

            val = submission_data.get(field_id)

            # 1. Required check
            if required and (val is None or val == "" or (isinstance(val, list) and len(val) == 0)):
                errors.append(f"Field '{label}' ({field_id}) is required.")
                continue

            if val is None or val == "":
                continue

            # 2. Type and bounds validation
            if field_type == "number":
                try:
                    num_val = float(val)
                    min_val = field.get("min_value")
                    max_val = field.get("max_value")
                    if min_val is not None and num_val < min_val:
                        errors.append(f"'{label}' must be at least {min_val}.")
                    if max_val is not None and num_val > max_val:
                        errors.append(f"'{label}' cannot exceed {max_val}.")
                except (ValueError, TypeError):
                    errors.append(f"'{label}' must be a valid number.")

            elif field_type == "imei":
                # IMEI string length 15 digits
                imei_str = str(val).strip()
                if not re.match(r"^\d{15}$", imei_str):
                    errors.append(f"'{label}' must be a valid 15-digit IMEI number.")

            elif field_type == "serial_number":
                sn_str = str(val).strip()
                if len(sn_str) < 3 or len(sn_str) > 50:
                    errors.append(f"'{label}' must be a valid serial number (3-50 alphanumeric characters).")

            elif field_type == "select" or field_type == "radio":
                options = field.get("options", [])
                if options and val not in options:
                    errors.append(f"'{label}' contains an invalid selection '{val}'.")

            elif field_type == "file" or field_type == "photo":
                if not isinstance(val, list) and not isinstance(val, str):
                    errors.append(f"'{label}' must provide uploaded image/file reference.")

        if errors:
            return False, errors
        return True, []
