FROM node:20-alpine AS build
WORKDIR /app
COPY client/package*.json client/
COPY server/package*.json server/
RUN npm --prefix client ci && npm --prefix server ci
COPY client client
COPY server server
RUN npm --prefix client run build && npm --prefix server run build && npm --prefix server prune --omit=dev

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3000
COPY --from=build /app/client/dist client/dist
COPY --from=build /app/server/dist server/dist
COPY --from=build /app/server/node_modules server/node_modules
COPY --from=build /app/server/package.json server/package.json
RUN mkdir -p server/uploads
EXPOSE 3000
CMD ["sh", "-c", "node server/dist/seed.js && node server/dist/main.js"]
