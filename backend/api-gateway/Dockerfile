# Образ шлюза. Отдельный от портала, потому что и приложение отдельное:
# у него своя версия Spring Boot (4.0.x под Spring Cloud Gateway 5.0.x),
# и складывать их в один образ значило бы выбрать одну версию на оба.

FROM maven:3.9.16-eclipse-temurin-25@sha256:93b8a14ea2f412782e4e842651273b4d903e35cc496284f178fbbe2d67d00976 AS maven-dist

FROM eclipse-temurin:25-jdk AS build
WORKDIR /build

# Use the wrapper's Maven version without downloading a distribution during the build.
COPY --from=maven-dist /usr/share/maven /opt/maven
COPY pom.xml ./
COPY src src

RUN --mount=type=cache,target=/root/.m2 /opt/maven/bin/mvn -B -DskipTests package

FROM eclipse-temurin:25-jre AS runtime

# Refresh affected packages already installed in the Ubuntu base image.
# The Java entrypoint does not use Ubuntu's Pebble supervisor.
RUN apt-get update \
    && apt-get install -y --no-install-recommends --only-upgrade \
        libc6 libc-bin libc-gconv-modules-extra locales \
        bsdutils libblkid1 libmount1 libsmartcols1 libuuid1 login mount util-linux \
        libssl3t64 openssl openssl-provider-legacy libexpat1 libzstd1 \
        login.defs passwd perl-base tar \
    && apt-get install -y --no-install-recommends curl \
    && rm -f /usr/bin/pebble \
    && rm -rf /var/lib/apt/lists/*

RUN useradd --system --create-home --uid 10002 vedal
USER vedal
WORKDIR /app

COPY --from=build --chown=vedal:vedal /build/target/api-gateway-*.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "/app/app.jar"]
