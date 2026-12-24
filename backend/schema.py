from pydantic import BaseModel,ConfigDict,Field,EmailStr


# Todo Table


# Parent schema

class Todobase(BaseModel):

    title:str=Field(max_length=25)
    description:str | None=Field(default=None,max_length=30)
    completed:bool=False


# Response Model

class Todoresponse(Todobase):

    id:int
    model_config = ConfigDict(from_attributes=True)


# User Request

class Todorequest(Todobase):
    pass 


# User Table

# Parent Schema

class Userbase(BaseModel):

    username:str=Field(min_length=2,max_length=30)
    email:EmailStr
    password:str=Field(min_length=4,max_length=128)


# Response Model

class Userresponse(BaseModel):
    id:int
    username:str
    email:EmailStr
    model_config=ConfigDict(from_attributes=True)

# User Request(Data send by user in frontend validation)

class Userrequest(Userbase):
    pass



# Data validation for Login Page


class Userlogin(BaseModel):
    email:EmailStr
    password:str=Field(min_length=4,max_length=128)

class Tokenresponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
