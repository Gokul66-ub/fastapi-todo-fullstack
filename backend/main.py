
from fastapi import FastAPI,Depends,HTTPException
from database import get_db
from schema import Todorequest,Todoresponse,Userresponse,Userrequest,Userlogin,Tokenresponse
from models import Todo,User
from database import session_local,engine,Base
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from fastapi.middleware.cors import CORSMiddleware

from security import hash_password,verify_password,create_access_token
from dependencies import get_current_user
# Create app

app=FastAPI()

origins = [
    "http://localhost:5500",
    "http://127.0.0.1:5500",
    "https://fastapi-todo-frontend-40m8.onrender.com"
    "https://fastapi-todo-frontend.onrender.com"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

# Create Table in the Database


#  Base.metadata.create_all(bind=engine)  (We maintain database creation in the alembic)



#  Todo Table API calls

# Post ->> Add data into DB

@app.post('/createtodo',response_model=Todoresponse)

def todo_add(useradd:Todorequest,db:Session=Depends(get_db),current_user:User=Depends(get_current_user)):

    db_add=Todo(title=useradd.title,description=useradd.description,completed=useradd.completed,user_id=current_user.id)

    db.add(db_add)
    db.commit()
    db.refresh(db_add)

    return db_add

# Get ->> All data from DB

@app.get('/getalltodo',response_model=list[Todoresponse])

def todo_get_all(db:Session=Depends(get_db),current_user:User=Depends(get_current_user)):

    get_all=db.query(Todo).filter(Todo.user_id==current_user.id).all()
    return get_all


# Get ->> Read data from DB based on id


@app.get('/gettodo/{id}',response_model=Todoresponse)

def todo_get(id:int,db:Session=Depends(get_db),current_user:User=Depends(get_current_user)):

    todo_id=db.query(Todo).filter(Todo.id==id,Todo.user_id == current_user.id).first()

    if not todo_id:
        raise HTTPException(status_code=404,detail='Id not found')

    return todo_id


# Update ->> Update data in DB


@app.put('/updatetodo/{id}',response_model=Todoresponse)


def todo_update(id:int,userupdate:Todorequest,db:Session=Depends(get_db),current_user:User=Depends(get_current_user)):

    todo_id=db.query(Todo).filter(Todo.id==id,Todo.user_id==current_user.id).first()

    if not todo_id:
        raise HTTPException(status_code=404,detail='id not found')

    for key,value in userupdate.model_dump().items():
        setattr(todo_id,key,value)

    db.commit()
    db.refresh(todo_id)

    return todo_id


# Delete ->>> Remove id from DB

@app.delete('/deletetodo/{id}')

def todo_delete(id:int,db:Session=Depends(get_db),current_user:User=Depends(get_current_user)):

    todo_id=db.query(Todo).filter(Todo.id==id,Todo.user_id==current_user.id).first()

    if not todo_id:
        raise HTTPException(status_code=404,detail='todo not found')

    db.delete(todo_id)
    db.commit()

    return {'message':'Todo is deleted successfully'}



# User Table API call

@app.post('/register',response_model=Userresponse)

def register_user(user:Userrequest,db:Session=Depends(get_db)):

    # Check email already exists or not

    existing_user=db.query(User).filter(User.email==user.email).first()

    if existing_user:
        raise HTTPException(status_code=409,detail='Email already registered')

    # Hash the password

    hashed_password=hash_password(user.password)

    # Create user object

    db_user=User(
        username=user.username,
        email=user.email,
        hashed_password=hashed_password
    )


    try:
        db.add(db_user)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409,detail='Registration conflict with existing data')

    db.refresh(db_user)

    return db_user

@app.post('/login',response_model=Tokenresponse)

def login_user(user:Userlogin,db:Session=Depends(get_db)):

    db_user=db.query(User).filter(User.email==user.email).first()

    if not db_user:
        raise HTTPException(status_code=401,detail='Invalid email or password')

    if not verify_password(user.password,db_user.hashed_password):
        raise HTTPException(status_code=401,detail='Invalid email or password')

    access_token=create_access_token(db_user.id)

    return{
        "access_token":access_token,
        "token_type":'bearer'
    }


# Current User information


@app.get("/me", response_model=Userresponse)
def get_me(current_user: User = Depends(get_current_user)):

    return current_user