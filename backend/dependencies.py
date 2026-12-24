from fastapi import Depends, HTTPException, status

from fastapi.security import (
    HTTPBearer,
    HTTPAuthorizationCredentials
)

from sqlalchemy.orm import Session

from database import get_db
from models import User
from security import verify_access_token

bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(credentials:HTTPAuthorizationCredentials | None=Depends(bearer_scheme),db:Session=Depends(get_db)):

     if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required",
            headers={"WWW-Authenticate": "Bearer"}
        )

     token=credentials.credentials

     user_id=verify_access_token(token)

     db_user=db.query(User).filter(User.id==user_id).first()

     if db_user is None:
         raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
            headers={"WWW-Authenticate": "Bearer"}
        )

     return db_user

