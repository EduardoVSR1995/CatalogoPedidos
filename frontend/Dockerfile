FROM node:20.19.5 AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20.19.5 AS runtime
WORKDIR /app

COPY --from=build /app/dist/frontend /app/dist/frontend
COPY package*.json ./

RUN npm ci --omit=dev

EXPOSE 4000
CMD ["npm", "run", "serve:ssr:frontend"]
