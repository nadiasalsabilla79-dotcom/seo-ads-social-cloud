FROM node:22-alpine

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=8080

COPY package.json package-lock.json* ./
RUN npm install --omit=dev && npm cache clean --force

COPY src ./src
COPY workflows ./workflows
COPY README.md ./README.md

USER node

EXPOSE 8080

CMD ["node", "src/index.js"]
