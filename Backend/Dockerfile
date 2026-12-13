FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

COPY .editorconfig ./.editorconfig
COPY Backend/global.json ./Backend/global.json
COPY Backend/Directory.Build.props ./Backend/Directory.Build.props
COPY Backend/Edas.Api/Edas.Api.csproj ./Backend/Edas.Api/
RUN dotnet restore ./Backend/Edas.Api/Edas.Api.csproj

COPY Backend/Edas.Api/ ./Backend/Edas.Api/
WORKDIR /src/Backend/Edas.Api
RUN dotnet publish Edas.Api.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app

ENV ASPNETCORE_HTTP_PORTS=8080
EXPOSE 8080

COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "Edas.Api.dll"]
