
from pydantic import BaseModel, EmailStr, Field, ConfigDict
from datetime import datetime


# Data received during registration
class UserCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


# Data returned to frontend
class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# Data received during login
class UserLogin(BaseModel):
    email: EmailStr
    password: str


# JWT response
class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"



class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str = Field(min_length=8, max_length=128)
