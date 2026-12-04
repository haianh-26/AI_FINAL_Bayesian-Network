"""FastAPI application entry point.

Run from ``backend/``::

    uvicorn app.main:app --host 127.0.0.1 --port 8000
"""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import diseases, health, model_info, predict, symptoms
from app.core.config import Settings, get_settings
from app.core.logging_config import configure_logging
from app.services.knowledge_service import KnowledgeService
from app.services.model_service import ModelService

logger = logging.getLogger("healthcheck")


def create_app(settings: Settings | None = None, load_model: bool = True) -> FastAPI:
    settings = settings or get_settings()
    configure_logging(settings.log_level)

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        # The model is loaded exactly once, here - never per request.
        if load_model:
            app.state.model_service.load(settings.model_path, settings.metadata_path,
                                         settings.evaluation_path)
        yield

    app = FastAPI(
        title=settings.app_name,
        version="1.0.0",
        description=(
            "Bayesian Network disease prediction API (academic project). "
            "Results are statistical estimates, not medical diagnoses."
        ),
        lifespan=lifespan,
    )
    app.state.settings = settings
    app.state.model_service = ModelService()
    app.state.knowledge = KnowledgeService(settings.knowledge_path, settings.categories_path)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["*"],
    )
    for r in (health.router, symptoms.router, predict.router, diseases.router, model_info.router):
        app.include_router(r, prefix=settings.api_prefix)

    @app.get("/", include_in_schema=False)
    def root() -> dict:
        return {"name": settings.app_name, "docs": "/docs", "health": f"{settings.api_prefix}/health"}

    return app


app = create_app()
