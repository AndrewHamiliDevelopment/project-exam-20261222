FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
EXPOSE 8080
# Apply migrations, then start the API
CMD ["sh", "-c", "npm run migrate && npm start"]
