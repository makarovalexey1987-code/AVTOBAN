FROM nginx:alpine

RUN rm /etc/nginx/conf.d/default.conf

COPY nginx.conf /etc/nginx/nginx.conf

RUN addgroup -S nginx-group && adduser -S nginx-user -G nginx-group

RUN mkdir -p /var/cache/nginx /var/log/nginx && \
    chown -R nginx-user:nginx-group /var/cache/nginx /var/log/nginx

EXPOSE 80 443

CMD ["nginx", "-g", "daemon off;"]
