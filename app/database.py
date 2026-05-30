import os
from datetime import datetime
from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, Text
from sqlalchemy.orm import DeclarativeBase, sessionmaker

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./accounting.db")

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    phone = Column(String, index=True)           # merchant's WhatsApp number
    type = Column(String)                        # "sale" | "purchase" | "expense" | "debt" | "payment"
    amount = Column(Float)
    currency = Column(String, default="SYP")     # SYP / EGP / YER / USD
    item = Column(String, nullable=True)         # "لحم" / "خضار"
    quantity = Column(Float, nullable=True)
    unit = Column(String, nullable=True)         # "كيلو" / "علبة"
    counterparty = Column(String, nullable=True) # customer / supplier name
    note = Column(Text, nullable=True)
    raw_text = Column(Text)                      # original transcribed text
    audio_url = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class Merchant(Base):
    __tablename__ = "merchants"

    id = Column(Integer, primary_key=True, index=True)
    phone = Column(String, unique=True, index=True)
    name = Column(String, nullable=True)
    currency = Column(String, default="SYP")
    registered_at = Column(DateTime, default=datetime.utcnow)


def init_db():
    Base.metadata.create_all(bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
