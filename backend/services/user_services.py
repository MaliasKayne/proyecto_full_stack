from sqlalchemy.orm import Session
from models.user_model import User

def get_user_by_email(db: Session, email: str):
    return db.query(User). filter(User.email == email).first()

def get_user_by_document(db: Session, document_number: str):
    if not document_number:
        return None
    return db.query(User).filter(User.document_number == document_number).first()

def get_user_by_id(db: Session, user_id: int):
    return db.query(User).filter(User.id == user_id).first()

def get_users(db: Session, page: int = 1, limit: int = 10):
    skip = (page - 1) * limit
    return db.query(User).offset(skip).limit(limit).all()

def delete_user( db: Session, user_id: int) -> bool:
    db_user = get_user_by_id(db, user_id)
    if not db_user:
        return False
    db.delete(db_user)
    db.commit()
    return True