FROM node:20-alpine as base

WORKDIR /app

COPY frontend-inspector/package*.json ./

RUN npm ci


FROM base as development

COPY frontend-inspector/ .

EXPOSE 3000

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "3000"]


FROM base as build

COPY frontend-inspector/ .

RUN npm run build


FROM nginx:alpine as production

COPY --from=build /app/dist /usr/share/nginx/html

COPY docker/frontend-inspector/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 3000

CMD ["nginx", "-g", "daemon off;"]
