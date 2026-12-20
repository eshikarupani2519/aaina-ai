
from datetime import datetime, timedelta, timezone

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError, VerificationError

from app.core.config import (
    JWT_SECRET_KEY,
    JWT_ALGORITHM,
    ACCESS_TOKEN_EXPIRE_MINUTES
)

# Create Argon2 password hasher
password_hasher = PasswordHasher()


# Hash a password before saving it
def hash_password(password: str) -> str:
    return password_hasher.hash(password)


# Verify entered password against stored hash
def verify_password(
    plain_password: str,
    hashed_password: str
) -> bool:

    try:
        return password_hasher.verify(
            hashed_password,
            plain_password
        )

    except (VerifyMismatchError, VerificationError):
        return False


# Generate JWT access token
def create_access_token(user_id: int) -> str:

    expiry = datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )

    payload = {
        "sub": str(user_id),
        "exp": expiry
    }

    token = jwt.encode(
        payload,
        JWT_SECRET_KEY,
        algorithm=JWT_ALGORITHM
    )

    return token


# Verify and decode JWT
def decode_access_token(token: str):

    try:
        payload = jwt.decode(
            token,
            JWT_SECRET_KEY,
            algorithms=[JWT_ALGORITHM]
        )

        user_id = int(payload["sub"])
        return user_id

    except (jwt.InvalidTokenError, ValueError, TypeError, KeyError):
        return None
