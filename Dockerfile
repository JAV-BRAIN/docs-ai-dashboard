e# --- Base image ---
FROM node:20-alpine

WORKDIR /app

# Install dependencies first to leverage Docker layer caching.
COPY package*.json ./
RUN npm install --omit=dev

# Copy the rest of the source.
COPY . .

ENV NODE_ENV=production
EXPOSE 3000

CMD ["node", "src/infrastructure/http/server.js"]
