from typing import Dict, Any, List


class TrustRiskEngine:
    @staticmethod
    def calculate_score_breakdown(entity_type: str, entity_id: str, data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Calculates multidimensional scores (Customer Trust, Vendor Trust, Lead Quality, Risk).
        Note: Customer price rejection DOES NOT lower customer trust score.
        """
        if entity_type == "CUSTOMER_TRUST":
            cancellations = data.get("cancellations", 0)
            completed_bookings = data.get("completed_bookings", 5)
            
            score = 100.0 - (cancellations * 5.0)
            score = max(50.0, min(100.0, score))
            
            return {
                "score_type": "CUSTOMER_TRUST",
                "entity_id": entity_id,
                "total_score": round(score, 1),
                "rating_label": "EXCELLENT" if score >= 90 else "GOOD" if score >= 75 else "FAIR",
                "factors": [
                    {
                        "name": "Successful Pickups",
                        "impact": round(completed_bookings * 2.0, 1),
                        "weight": 0.6,
                        "description": f"Completed {completed_bookings} verified pickups",
                        "status": "GOOD"
                    },
                    {
                        "name": "Price Choice Freedom",
                        "impact": 0.0,
                        "weight": 0.4,
                        "description": "Price rejections are normal customer choices and do not reduce trust score",
                        "status": "NEUTRAL"
                    }
                ]
            }

        if entity_type == "VENDOR_TRUST":
            qc_accuracy = data.get("qc_accuracy", 95.0)
            acceptance_rate = data.get("acceptance_rate", 90.0)
            cancellation_rate = data.get("cancellation_rate", 2.0)

            score = (0.50 * qc_accuracy) + (0.35 * acceptance_rate) + (0.15 * (100.0 - cancellation_rate))
            score = max(30.0, min(100.0, score))

            return {
                "score_type": "VENDOR_TRUST",
                "entity_id": entity_id,
                "total_score": round(score, 1),
                "rating_label": "PLATINUM" if score >= 92 else "GOLD" if score >= 80 else "SILVER",
                "factors": [
                    {
                        "name": "QC Valuation Accuracy",
                        "impact": round(qc_accuracy * 0.50, 1),
                        "weight": 0.5,
                        "description": f"QC accuracy benchmark {qc_accuracy}%",
                        "status": "GOOD" if qc_accuracy >= 85 else "WARNING"
                    },
                    {
                        "name": "Lead Response SLA",
                        "impact": round(acceptance_rate * 0.35, 1),
                        "weight": 0.35,
                        "description": f"Lead acceptance rate {acceptance_rate}%",
                        "status": "GOOD"
                    }
                ]
            }

        # Fallback generic score
        return {
            "score_type": entity_type,
            "entity_id": entity_id,
            "total_score": 90.0,
            "rating_label": "GOOD",
            "factors": []
        }
