import getpass

from sqlalchemy import select

from app.core.security import hash_password
from app.database.session import SessionLocal
from app.models.user import User


def create_admin():
    print("\nCreate Admin Account")
    print("--------------------")

    name = input("Enter admin name: ").strip()
    email = input("Enter admin email: ").strip().lower()
    password = getpass.getpass("Enter admin password: ")

    if not name or not email or not password:
        print("All fields are required.")
        return

    if len(password) < 8:
        print("Password must contain at least 8 characters.")
        return

    db = SessionLocal()

    try:
        existing_user = db.scalar(
            select(User).where(User.email == email)
        )

        if existing_user:
            print("An account with this email already exists.")
            return

        admin = User(
            name=name,
            email=email,
            password_hash=hash_password(password),
            role="admin",
        )

        db.add(admin)
        db.commit()

        print(f"\nAdmin account created successfully for {email}.")

    except Exception as error:
        db.rollback()
        print("Error type:", type(error).__name__)
        print("Error details:", error)

    finally:
        db.close()


if __name__ == "__main__":
    create_admin()

