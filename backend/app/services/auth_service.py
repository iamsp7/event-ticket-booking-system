from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.models.user import User, UserRole
from app.schemas.auth import UserRegister
from app.core.security import hash_password
from app.repositories.user_repository import UserRepository


class DuplicateEmailError(Exception):
    pass


class AuthService:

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