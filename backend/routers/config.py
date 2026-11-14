from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from db.database import get_bd
from models.config_models import SiteConfig
from schemas.config_schema import SiteConfigBase, SiteConfigResponse

router = APIRouter(
    prefix="/config",
    tags=["Configuracion"]
)

@router.get("",response_model=SiteConfigResponse)
def get_config(db:Session = Depends(get_bd)):
    config = db.query(SiteConfig).first()
    if not config:
        config = SiteConfig(
            hotel_name = "ADSO Hotel",
            menu = [
                {"title":"Inicio", "path":"/" },
                {"title":"Habitaciones", "path":"/rooms" },
                {"title":"Galeria", "path":"/gallery" },
            ],
            social_networks=[]
        )
        db.add(config)
        db.commit()
        db.refresh(config)
    return config