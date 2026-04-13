FROM alpine:3.20

ARG FRP_VERSION=0.34.3
ARG FRP_ARCH=amd64

WORKDIR /app
ENV PATH=$PATH:/app

RUN apk add --no-cache ca-certificates tar wget \
    && wget -O /tmp/frp.tar.gz \
        https://github.com/fatedier/frp/releases/download/v${FRP_VERSION}/frp_${FRP_VERSION}_linux_${FRP_ARCH}.tar.gz \
    && tar -xzf /tmp/frp.tar.gz -C /tmp \
    && mv /tmp/frp_${FRP_VERSION}_linux_${FRP_ARCH}/frps /app/frps \
    && mv /tmp/frp_${FRP_VERSION}_linux_${FRP_ARCH}/frpc /app/frpc \
    && chmod +x /app/frps /app/frpc \
    && rm -rf /tmp/frp.tar.gz /tmp/frp_${FRP_VERSION}_linux_${FRP_ARCH}

COPY . /conf
RUN chmod +x /conf/run.sh
EXPOSE 80
EXPOSE 7400
