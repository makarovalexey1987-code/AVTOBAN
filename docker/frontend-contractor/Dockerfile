FROM node:20-alpine as base

WORKDIR /app

COPY frontend-contractor/package*.json ./

RUN npm ci


FROM base as development

COPY frontend-contractor/ .

EXPOSE 3001

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "3001"]


FROM base as build

COPY frontend-contractor/ .

RUN npm run build


FROM nginx:alpine as production

COPY --from=build /app/dist /usr/share/nginx/html

COPY docker/frontend-contractor/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 3001

CMD ["nginx", "-g", "daemon off;"]
