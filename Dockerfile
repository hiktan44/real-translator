FROM node:22-alpine

WORKDIR /app

# Bağımlılıklar
COPY backend/package.json backend/
COPY frontend/package.json frontend/
RUN cd backend && npm install --omit=dev
RUN cd frontend && NODE_ENV=development npm install --include=dev

# Kaynak kod
COPY backend backend
COPY frontend frontend

# Frontend derleme (Gemini anahtarı derleme sırasında gömülür)
ARG VITE_GEMINI_API_KEY
ARG VITE_USE_VERTEX=false
ENV VITE_GEMINI_API_KEY=$VITE_GEMINI_API_KEY
ENV VITE_USE_VERTEX=$VITE_USE_VERTEX
RUN cd frontend && npx vite build

# Kalıcı veri klasörü (data.json burada tutulur)
ENV NODE_ENV=production
EXPOSE 3000

CMD ["node", "backend/server.js"]
