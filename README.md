# 🎟️ Enterprise Support Ticket System

A full-stack, enterprise-grade Support Ticket Management System built with **Spring Boot** and **React**. This project demonstrates a secure, microservices-ready architecture featuring centralized Identity and Access Management (IAM) via Keycloak, and secure secret management using HashiCorp Vault.

## ️ Architecture & Tech Stack

### Backend
- **Java 17 & Spring Boot 3**: RESTful API development.
- **Spring Security & OAuth2**: Secured Resource Server validating JWTs.
- **PostgreSQL**: Relational database for persistent storage.
- **HashiCorp Vault**: Dynamic, zero-hardcoded secret management for database credentials.
- **Docker**: Containerized infrastructure.

### Frontend
- **React 18 (Vite)**: Fast, modern Single Page Application (SPA).
- **Keycloak JS Adapter**: OIDC/OAuth2 integration for secure authentication.
- **Axios**: HTTP client for API communication.

### Infrastructure & Security
- **Keycloak**: Centralized Identity Provider (IdP) handling authentication, authorization, and Role-Based Access Control (RBAC).
- **Docker Compose**: Orchestrates PostgreSQL, Keycloak, and Vault.

## ✨ Key Features

- **Role-Based Access Control (RBAC)**: 
  - **Employees** can create and view their own tickets.
  - **IT Staff** can view all tickets and update their status (Approve/Reject).
- **Zero-Trust Security**: Database passwords are never hardcoded. Spring Boot fetches them dynamically from HashiCorp Vault at startup.
- **Stateless Authentication**: Frontend communicates with Keycloak to obtain JWTs, which are passed to the Spring Boot backend for local cryptographic validation.
- **Dynamic UI Rendering**: The React dashboard adapts its layout and available actions based on the user's roles extracted from the JWT.


