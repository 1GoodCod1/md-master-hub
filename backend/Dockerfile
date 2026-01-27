# Development stage
FROM node:22-alpine AS development

RUN apk add --no-cache tini wget

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run prisma:generate

EXPOSE 4000

ENTRYPOINT ["/sbin/tini", "--"]
CMD ["npm", "run", "start:dev"]

# Production stage
FROM node:22-alpine AS production

ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}

RUN apk add --no-cache tini wget

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY --from=development /app/dist ./dist
COPY --from=development /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=development /app/prisma ./prisma

EXPOSE 4000

ENTRYPOINT ["/sbin/tini", "--"]
CMD ["node", "dist/main"]
