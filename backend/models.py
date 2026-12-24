from sqlalchemy import String,Integer,Boolean,ForeignKey
from sqlalchemy.orm import Mapped,mapped_column,relationship


from database import Base


# Create Table


class Todo(Base):

     __tablename__='todos'

     id:Mapped[int]=mapped_column(Integer,primary_key=True,autoincrement=True)
     title:Mapped[str]=mapped_column(String(25),nullable=False)
     description:Mapped[str]=mapped_column(String(30),nullable=True)
     completed:Mapped[bool]=mapped_column(Boolean,default=False)

     # Newly Added column

     user_id:Mapped[int]=mapped_column(ForeignKey('users.id'),nullable=False)

     # Relationship b/w table

     user:Mapped['User']=relationship(
          "User",
          back_populates='todos'

     )


class User(Base):

    __tablename__ = "users"

    id: Mapped[int] = mapped_column(
        Integer, primary_key=True, index=True
    )

    username: Mapped[str] = mapped_column(
        String(50), nullable=False
    )

    email: Mapped[str] = mapped_column(
        String(255), unique=True, nullable=False
    )

    hashed_password: Mapped[str] = mapped_column(
        String, nullable=False
    )

    todos: Mapped[list["Todo"]] = relationship(
        "Todo",
        back_populates="user",
        cascade="all, delete-orphan"
    )