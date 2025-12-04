# Use official Node image
FROM node:20-alpine

WORKDIR /app

# Install dependencies first (better caching)
COPY package.json .
RUN npm install

# Copy code
COPY . .

# Run the vite server
CMD ["npm", "run", "dev", "--", "--host"]