import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, WebSocket, WebSocketDisconnect, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import select, func
from app.core.config import settings
from app.core.database import async_engine, Base, AsyncSessionLocal
import app.models
from app.core.exceptions import BWMDomainError
from app.api.v1.router import api_v1_router
from app.api.v1.health import router as health_router
from app.services.realtime import ws_manager
from app.models.b2c_dispatch import B2CMaterialSpec
from app.scripts.seed_b2c_catalog import seed_b2c_marketplace_data


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Ensure database schema tables are created
    async with async_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    # Seed B2C catalog, Mumbai fleet & demo customer idempotently if empty
    async with AsyncSessionLocal() as session:
        spec_cnt = (await session.execute(select(func.count()).select_from(B2CMaterialSpec))).scalar_one()
        if spec_cnt == 0:
            await seed_b2c_marketplace_data()
    yield
    # Shutdown
    await async_engine.dispose()


app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    description="BWM Production Backend API — FastAPI, SQLAlchemy, PostgreSQL, Redis, Celery",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS Middleware configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(BWMDomainError)
async def domain_exception_handler(request: Request, exc: BWMDomainError):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "success": False,
            "error": {
                "code": exc.code,
                "message": exc.message,
                "details": exc.details
            }
        }
    )


@app.websocket("/ws")
async def websocket_endpoint(
    websocket: WebSocket,
    role: str | None = Query(None),
    entity_id: str | None = Query(None),
    booking_id: str | None = Query(None),
):
    await ws_manager.connect(websocket, role=role, entity_id=entity_id, booking_id=booking_id)
    try:
        while True:
            data = await websocket.receive_json()
            if isinstance(data, dict) and data.get("action") == "SUBSCRIBE":
                ws_manager.update_subscription(
                    websocket,
                    role=data.get("role"),
                    entity_id=data.get("entity_id"),
                    booking_id=data.get("booking_id"),
                )
                await websocket.send_json({"event": "SUBSCRIBED", "data": data})
            elif isinstance(data, dict) and data.get("action") == "PING":
                await websocket.send_json({"event": "PONG"})
            else:
                await websocket.send_json({"event": "ECHO", "data": data})
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket)


# Include Routers
app.include_router(health_router)
app.include_router(api_v1_router)
