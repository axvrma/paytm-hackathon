from app.models.contracts import now

EVENTS = [
    (
        "Inventory shortage",
        "Inventory",
        "High",
        "Inventory cover",
        "Review a staged replenishment",
        "temporal-1",
    ),
    (
        "Supplier price increase",
        "Costs",
        "High",
        "Gross margin",
        "Compare supplier quotes before ordering",
        "macro-1",
    ),
    (
        "Low afternoon footfall",
        "Demand",
        "Medium",
        "Order volume",
        "Test a small display change",
        "spatial-1",
    ),
    (
        "Higher weekend demand",
        "Demand",
        "Medium",
        "Stock availability",
        "Model a smaller buffer order",
        "temporal-1",
    ),
    (
        "Expiring inventory",
        "Inventory",
        "High",
        "Inventory exposure",
        "Review expiry dates and a limited offer",
        "temporal-1",
    ),
    (
        "Unusual sales decline",
        "Sales",
        "High",
        "Revenue",
        "Check the synthetic sales assumptions",
        "temporal-1",
    ),
    (
        "Competitor pricing pressure",
        "Competition",
        "Medium",
        "Contribution margin",
        "Compare a discount with a no-discount alternative",
        "spatial-1",
    ),
]


def event_at(index: int, sequence: int):
    title, category, severity, metric, action, evidence = EVENTS[index % len(EVENTS)]
    return {
        "id": f"event-{sequence}",
        "timestamp": now(),
        "title": title,
        "category": category,
        "severity": severity,
        "metric": metric,
        "action": action,
        "evidence": evidence,
        "source": "Simulated Event",
    }
