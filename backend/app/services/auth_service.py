from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.models.user import User, UserRole
from app.schemas.auth import UserRegister
from app.core.security import hash_password
from app.repositories.user_repository import UserRepository
from app.schemas.auth import UserLogin

from app.core.security import (
    verify_password,
    create_access_token
)

class DuplicateEmailError(Exception):
    pass

class InvalidCredentialsError(Exception):
    pass

class AuthService:

    def login(self, data: UserLogin) -> dict:

        email = data.email.lower()

        user = self.repository.get_by_email(email)

        if not user or not verify_password(
            data.password,
            user.password_hash
        ):
            raise InvalidCredentialsError(
                "Invalid email or password"
            )

        access_token = create_access_token(
            user_id=str(user.id),
            role=user.role.value
        )

        return {
            "access_token": access_token,
            "token_type": "bearer"
        }


    def __init__(self, db: Session):
        self.db = db
        self.repository = UserRepository(db)

    def register(self, data: UserRegister) -> User:

        email = data.email.lower()

        existing_user = self.repository.get_by_email(email)

        if existing_user:
            raise DuplicateEmailError(
                "Email is already registered"
            )

        user = User(
            name=data.name,
            email=email,
            password_hash=hash_password(data.password),
            role=UserRole.USER
        )

        try:
            self.repository.create(user)
            self.db.commit()

        except IntegrityError as exc:
            self.db.rollback()

            if getattr(exc.orig, "sqlstate", None) == "23505":
                raise DuplicateEmailError(
                    "Email is already registered"
                ) from exc

            raise

        self.db.refresh(user)

        return user