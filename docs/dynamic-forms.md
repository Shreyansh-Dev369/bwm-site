# Dynamic Customer Forms Architecture (`docs/dynamic-forms.md`)

## Overview
The BWM platform renders dynamic customer submission forms based on category/subcategory definitions stored in the PostgreSQL database (`dynamic_forms` table).

## Field Types & Validation Engine
- `number`: Validates numeric bounds (`min_value`, `max_value`) and step precision.
- `text`: Validates string length and sanitized text.
- `select` / `radio`: Validates selected value against enumerated options list.
- `multiselect`: Validates array of selected checkboxes.
- `imei`: Enforces 15-digit numeric string format (`^\d{15}$`).
- `serial_number`: Enforces 3-50 alphanumeric character format.
- `boolean`: Toggles conditional sub-fields.
- `file` / `photo`: Enforces presigned S3 media URL upload.

## Authoritative Server-Side Validation
Frontend renders UX validation rules, but FastAPI (`DynamicFormValidationEngine`) acts as the single source of truth and validates every payload before booking creation.
