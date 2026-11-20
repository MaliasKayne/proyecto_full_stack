from fastapi import APIRouter, HTTPException, Depends, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from core.security import create_access_token, create_refresh_token, verify_password
from db.database import get_bd
from services.user_service import get_user_by_email, get_user_by_document, create_user
from schemas.user_schema import UserCreate, UserResponse, Token

router = APIRouter(
    prefix="/auth",
    tags=["auth"]
)

@router.post("/login", response_model=Token)
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_bd)
):
    user_db = get_user_by_email(db, form_data.username)

    if not user_db:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email no registrado"
        )

    if not verify_password(form_data.password, user_db.password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Contrasena invalida"
        )

    access_token = create_access_token({"sub": user_db.email})
    refresh_token = create_refresh_token({"sub": user_db.email})

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer"
    }

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register_guest(user_data: UserCreate, db: Session = Depends(get_bd)):
    user_dic = user_data.model_dump()
    user_dic["role"] = "guest"
    user_dic["disabled"] = False

    if get_user_by_email(db, user_dic["email"]):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El email ya esta registrado"
        )

    if user_dic.get("document_number") and get_user_by_document(db, user_dic["document_number"]):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El numero de documento ya esta registrado"
        )
    
    return create_user(db, user_dic)