from jose import jwt

from core.config import ALGORITHM, SECRET
from core.security import (
    create_access_token,
    create_refresh_token,
    hash_password,
    verify_password,
)


def test_hash_and_verify_password():
    raw = "MiClaveSegura123!"
    hashed = hash_password(raw)

    assert hashed != raw
    assert verify_password(raw, hashed) is True
    assert verify_password("ClaveIncorrecta", hashed) is False


def test_create_access_token_contains_subject_and_exp():
    token = create_access_token({"sub": "user@hotel.com"})
    payload = jwt.decode(token, SECRET, algorithms=[ALGORITHM])

    assert payload["sub"] == "user@hotel.com"
    assert "exp" in payload


def test_create_refresh_token_contains_subject_and_exp():
    token = create_refresh_token({"sub": "user@hotel.com"})
    payload = jwt.decode(token, SECRET, algorithms=[ALGORITHM])

    assert payload["sub"] == "user@hotel.com"
    assert "exp" in payload
