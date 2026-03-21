FROM node:20-alpine as base

WORKDIR /app

COPY frontend-admin/package*.json ./

RUN npm ci


FROM base as development

COPY frontend-admin/ .

EXPOSE 3002

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "3002"]


FROM base as build

COPY frontend-admin/ .

RUN npm run build


FROM nginx:alpine as production

COPY --from=build /app/dist /usr/share/nginx/html

COPY docker/frontend-admin/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 3002

CMD ["nginx", "-g", "daemon off;"]
