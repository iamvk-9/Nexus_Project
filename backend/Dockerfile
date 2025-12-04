# Use official Python image
FROM python:3.12-slim

# Set working directory
WORKDIR /app

# Copy requirements and install them
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the app code
COPY . .

# Run the app (Host 0.0.0.0 is required for Docker)
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]