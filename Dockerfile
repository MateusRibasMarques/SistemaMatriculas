FROM eclipse-temurin:25-jdk-noble AS build

WORKDIR /app

COPY Back/ ./Back/
COPY Cobrancas/ ./Cobrancas/

WORKDIR /app/Back

RUN sed -i 's/\r$//' mvnw
RUN chmod +x mvnw
RUN ./mvnw clean package -DskipTests
RUN cp target/*.jar /app/app.jar
RUN javac /app/Cobrancas/CobrancasSimulador.java

FROM eclipse-temurin:25-jre-noble

WORKDIR /app

COPY --from=build /app/app.jar app.jar
COPY --from=build /app/Cobrancas/ ./Cobrancas/

EXPOSE 8080

CMD ["sh", "-c", "java -Xmx64m -cp Cobrancas CobrancasSimulador & exec java -Xmx256m -jar app.jar"]