# Admin API router aggregation
from fastapi import APIRouter, Depends

from app.deps import get_current_admin

from app.api.admin import (
    audit_logs,
    dashboard,
    finance,
    drama_assets,
    drama_episodes,
    drama_fragments,
    drama_projects,
    ledger,
    orders,
    projects,
    queues,
    settings,
    tasks,
    teams,
    templates,
    usage,
    users,
    works,
)

router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(get_current_admin)])
router.include_router(audit_logs.router)
router.include_router(dashboard.router)
router.include_router(finance.router)
router.include_router(queues.router)
router.include_router(tasks.router)
router.include_router(settings.router)
router.include_router(users.router)
router.include_router(teams.router)
router.include_router(orders.router)
router.include_router(ledger.router)
router.include_router(usage.router)
router.include_router(projects.router)
router.include_router(works.router)
router.include_router(templates.router)
router.include_router(drama_projects.router)
router.include_router(drama_assets.router)
router.include_router(drama_episodes.router)
router.include_router(drama_fragments.router)
