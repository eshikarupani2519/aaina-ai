
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.db.database import get_db
from app.db.models import User
from app.schemas.user import (
    UserCreate,
    UserLogin,
    UserResponse,
    TokenResponse
)
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
    decode_access_token
)
import hashlib
import secrets

from datetime import datetime, timedelta, timezone

from app.db.models import PasswordResetToken
from app.schemas.user import (
    ForgotPasswordRequest,
    ResetPasswordRequest
)
from app.services.email_service import send_reset_email
from app.core.config import FRONTEND_URL
router = APIRouter()

# Reads Bearer token from Authorization header
bearer_scheme = HTTPBearer()


# REGISTER
@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def register_user(
    user_data: UserCreate,
    db: Session = Depends(get_db)
):

    existing_user = db.query(User).filter(
        User.email == user_data.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Email is already registered"
        )

    new_user = User(
        name=user_data.name,
        email=user_data.email,
        password_hash=hash_password(user_data.password)
    )

    db.add(new_user)

    try:
        db.commit()
        db.refresh(new_user)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Email is already registered"
        )

    return new_user


# LOGIN
@router.post("/login", response_model=TokenResponse)
def login_user(
    login_data: UserLogin,
    db: Session = Depends(get_db)
):

    user = db.query(User).filter(
        User.email == login_data.email
    ).first()

    if not user or not verify_password(
        login_data.password,
        user.password_hash
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    access_token = create_access_token(user.id)

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }


# GET CURRENT LOGGED-IN USER
def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db)
):

    token = credentials.credentials

    user_id = decode_access_token(token)

    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"}
        )

    user = db.query(User).filter(
        User.id == user_id
    ).first()

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found"
        )

    return user


# GET LOGGED-IN USER PROFILE
@router.get("/me", response_model=UserResponse)
def get_my_profile(
    current_user: User = Depends(get_current_user)
):
    return current_user


# FORGOT PASSWORD
@router.post("/forgot-password")
def forgot_password(
    request: ForgotPasswordRequest,
    db: Session = Depends(get_db)
):

    user = db.query(User).filter(
        User.email == request.email
    ).first()

    # Same response whether email exists or not
    response = {
        "message": "If an account exists with this email, a password reset link will be sent."
    }

    if not user:
        return response

    # Generate a secure random token
    reset_token = secrets.token_urlsafe(32)

    # Store only its SHA-256 hash
    token_hash = hashlib.sha256(
        reset_token.encode()
    ).hexdigest()

    # Expire after 15 minutes
    expiry = datetime.now(timezone.utc) + timedelta(minutes=15)

    # Invalidate previous unused reset tokens
    db.query(PasswordResetToken).filter(
        PasswordResetToken.user_id == user.id,
        PasswordResetToken.used == False
    ).update({"used": True})

    reset_record = PasswordResetToken(
        user_id=user.id,
        token_hash=token_hash,
        expires_at=expiry
    )

    db.add(reset_record)
    db.commit()

    # Link to React reset password page
    reset_link = (
        f"{FRONTEND_URL}/reset-password?token={reset_token}"
    )

    try:
        send_reset_email(user.email, reset_link)

    except Exception:
        db.rollback()
        db.query(PasswordResetToken).filter(
            PasswordResetToken.token_hash == token_hash
        ).delete()
        db.commit()

        raise HTTPException(
            status_code=503,
            detail="Unable to send reset email. Please try again later."
        )

    return response


# RESET PASSWORD
@router.post("/reset-password")
def reset_password(
    request: ResetPasswordRequest,
    db: Session = Depends(get_db)
):

    # Hash the token received from the email link
    token_hash = hashlib.sha256(
        request.token.encode()
    ).hexdigest()

    reset_record = db.query(PasswordResetToken).filter(
        PasswordResetToken.token_hash == token_hash
    ).first()

    if not reset_record:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired reset link"
        )

    if reset_record.used:
        raise HTTPException(
            status_code=400,
            detail="This reset link has already been used"
        )

    # MySQL DATETIME may return a naive datetime
    expiry = reset_record.expires_at

    if expiry.tzinfo is None:
        expiry = expiry.replace(tzinfo=timezone.utc)

    if datetime.now(timezone.utc) >= expiry:
        raise HTTPException(
            status_code=400,
            detail="Reset link has expired. Please request a new one."
        )

    user = db.query(User).filter(
        User.id == reset_record.user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=400,
            detail="Invalid reset request"
        )

    # Hash the new password
    user.password_hash = hash_password(request.new_password)

    # Mark reset token as used
    reset_record.used = True

    db.commit()

    return {
        "message": "Password updated successfully. Please log in with your new password."
    }

