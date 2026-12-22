# Miroir officiel de Docker Hub, sans sa limite de téléchargements.
ARG DEPOT=public.ecr.aws/docker/library

FROM ${DEPOT}/maven:3-eclipse-temurin-25 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -B -q dependency:go-offline
COPY src src
# Les tests demandent une base : ils tournent dans la CI, avant la construction de l'image.
RUN mvn -B -q package -DskipTests && java -Djarmode=tools -jar target/xew-backend.jar extract --layers --destination out

FROM ${DEPOT}/eclipse-temurin:25-jre-alpine
WORKDIR /app
# Le volume des photos garde ce propriétaire à sa création.
RUN adduser -S -u 10001 xew && mkdir /photos && chown 10001 /photos
COPY --from=build /app/out/dependencies/ ./
COPY --from=build /app/out/spring-boot-loader/ ./
COPY --from=build /app/out/snapshot-dependencies/ ./
COPY --from=build /app/out/application/ ./
USER 10001
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=65", "-XX:+ExitOnOutOfMemoryError", "-jar", "xew-backend.jar"]
