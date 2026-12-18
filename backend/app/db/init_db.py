
from app.db.database import Base, engine
from app.db import models

Base.metadata.create_all(bind=engine)

print("Aaina AI database tables created successfully!")
