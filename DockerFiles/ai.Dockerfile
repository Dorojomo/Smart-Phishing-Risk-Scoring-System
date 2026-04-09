# Use a slim Python image for smaller footprint
FROM python:3.11-slim

WORKDIR /app

# Copy requirements and install dependencies
# ai_service/requirements.txt bulunmalı
COPY ai_service/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY ai_service/ .

# Expose the port FastAPI runs on
EXPOSE 8000

# Start the service using uvicorn
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]