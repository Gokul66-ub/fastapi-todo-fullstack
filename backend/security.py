from pwdlib import PasswordHash

from config import (SECRET_KEY,ALGORITHM,ACCESS_TOKEN_EXPIRE_MINUTES)

import jwt
from datetime import datetime, timedelta, timezone

from jwt.exceptions import InvalidTokenError, ExpiredSignatureError
from fastapi import HTTPException, status

password_hash=PasswordHash.recommended()


def hash_password(password:str)->str:
    return password_hash.hash(password)



def verify_password(plain_password: str,hashed_password: str) -> bool:

    return password_hash.verify(
        plain_password,
        hashed_password
    )

def create_access_token(user_id:int)->str:

    current_time=datetime.now(timezone.utc)
    expire_time=current_time+timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)

    payload={
        'sub':str(user_id),
        'iat':current_time,
        'exp':expire_time
    }

    token=jwt.encode(payload,SECRET_KEY,algorithm=ALGORITHM)

    return token




def verify_access_token(token: str) -> int:

    try:

        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM],
            options={"require": ["sub", "exp"]}
        )

        user_id = int(payload["sub"])

        if user_id <= 0:
            raise ValueError("Invalid user ID")

        return user_id

    except ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Access token has expired",
            headers={"WWW-Authenticate": "Bearer"}
        )

    except (InvalidTokenError, ValueError, TypeError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid access token",
            headers={"WWW-Authenticate": "Bearer"}
        )