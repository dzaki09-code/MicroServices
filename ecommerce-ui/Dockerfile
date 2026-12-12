FROM node:22-alpine 

WORKDIR /app

COPY package*.json ./
RUN npm ci --no-audit --no-fund

ARG VITE_PRODUCT_URL=http://localhost:8080
ARG VITE_CART_URL=http://localhost:8080
ARG VITE_REVIEW_URL=http://localhost:8080
ARG VITE_ORDER_URL=http://localhost:8080

ENV VITE_PRODUCT_URL=$VITE_PRODUCT_URL \
    VITE_CART_URL=$VITE_CART_URL \
    VITE_REVIEW_URL=$VITE_REVIEW_URL \
    VITE_ORDER_URL=$VITE_ORDER_URL

COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
