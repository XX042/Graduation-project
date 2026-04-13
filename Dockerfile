# --- Local runtime build ---
FROM python:3.7.17-alpine3.18

ARG WORKDIR
ENV WORKDIR_IN ${WORKDIR}

RUN apk add --no-cache \
    docker-cli \
    gcc \
    git \
    libffi-dev \
    linux-headers \
    make \
    mariadb-client \
    musl-dev \
    openssl-dev

WORKDIR $WORKDIR
COPY requirements.txt /tmp/requirements.txt
RUN pip install --no-cache-dir -r /tmp/requirements.txt
RUN mkdir -p $WORKDIR /var/log/CTFd /var/uploads
COPY . $WORKDIR

RUN for d in CTFd/plugins/*; do \
      if [ -f "$d/requirements.txt" ]; then \
        pip install --no-cache-dir -r $d/requirements.txt; \
      fi; \
    done;

RUN chmod +x $WORKDIR/docker-entrypoint.sh

EXPOSE 8000
ENTRYPOINT ${WORKDIR_IN}/docker-entrypoint.sh
