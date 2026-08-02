# Service Registry

> **Version:** Draft 1.0
> **Applies To:** Cublocks Platform
> **Layer:** Platform Services

---

# Overview

The Service Registry is the central mechanism responsible for registering, locating, and managing platform services.

Rather than allowing components to instantiate or locate services manually, every platform service is registered with the Service Registry during application startup.

Consumers request services through the registry, ensuring loose coupling and consistent dependency management across the platform.

The Service Registry is one of the core infrastructure components of Cublocks.

---

# Purpose

The Service Registry exists to solve several architectural challenges.

- Centralize service management.
- Eliminate direct dependencies.
- Support dependency injection.
- Allow implementations to be replaced.
- Simplify testing.
- Enable platform extensibility.
- Prevent uncontrolled object creation.

Without a registry, every component would need to know how to create every service it depends on.

---

# Responsibilities

The Service Registry is responsible for:

- Registering services.
- Locating services.
- Creating services when required.
- Managing service lifetimes.
- Preventing duplicate registrations.
- Resolving dependencies.
- Disposing services during shutdown.

The registry does **not** implement business logic.

---

# Architectural Position

```
Application
        │
        ▼
Platform
        │
        ▼
Service Registry
        │
        ├──────────────┐
        ▼              ▼
Core Services     Feature Services
        │              │
        ▼              ▼
Workbench       Plugins
```

The Platform owns the Service Registry.

Everything else communicates through it.

---

# Design Principles

The Service Registry follows several architectural principles.

## Interface First

Consumers never depend on concrete implementations.

Instead they depend on service interfaces.

Example:

```typescript
IWorkspaceService;
```

instead of

```typescript
WorkspaceService;
```

---

## Single Registration

Each service should only be registered once.

Duplicate registrations should fail during startup.

---

## Lazy Resolution

Services should be created only when required unless explicitly configured otherwise.

This reduces startup time and memory usage.

---

## Explicit Dependencies

Services should clearly declare the services they require.

Hidden dependencies should be avoided.

---

## Platform Ownership

The registry belongs to the Platform.

It is **not** a global singleton.

---

# Registration

During startup the Platform registers every core service.

Example flow:

```
Platform

↓

Create Registry

↓

Register Configuration Service

↓

Register Logging Service

↓

Register Event Service

↓

Register Command Service

↓

Register Workspace Service

↓

Register Kernel Service

↓

Register Device Service

↓

Start Workbench
```

After registration, services become available to the rest of the platform.

---

# Service Descriptor

Every registered service consists of:

- Interface Identifier
- Implementation
- Lifetime
- Dependencies
- Metadata

Conceptually:

```
Service Descriptor

Identifier

Implementation

Dependencies

Lifetime

Metadata
```

The registry stores descriptors rather than concrete instances whenever possible.

---

# Service Resolution

Components request services using their interface.

Example:

```typescript
const workspace = services.get(IWorkspaceService);
```

The registry locates the corresponding implementation.

If necessary it creates the service.

The consumer never knows how the service was constructed.

---

# Dependency Resolution

Services may depend on other services.

Example:

```
Workspace Service

↓

File Service

↓

Storage Service

↓

Logging Service
```

The registry resolves these dependencies automatically.

Circular dependencies should be detected and rejected.

---

# Service Lifetimes

Cublocks supports multiple service lifetimes.

---

## Singleton

One instance exists for the lifetime of the Platform.

Examples:

- ConfigurationService
- LoggingService
- EventService
- CommandService

---

## Lazy Singleton

Created only when first requested.

Examples:

- AIService
- DeviceService
- ToolchainService

---

## Transient

A new instance is created every time.

Transient services should be rare.

They are typically used for lightweight helper objects.

---

# Startup Sequence

```
Platform Created

↓

Service Registry Created

↓

Core Services Registered

↓

Core Services Initialized

↓

Plugins Loaded

↓

Plugin Services Registered

↓

Workbench Started

↓

Platform Ready
```

---

# Shutdown Sequence

```
Workbench Closed

↓

Plugins Disposed

↓

Services Disposed

↓

Registry Cleared

↓

Platform Shutdown
```

Services should dispose resources in the reverse order of initialization.

---

# Error Handling

The registry should detect common errors.

Examples include:

- Duplicate service registration.
- Unknown service requests.
- Circular dependencies.
- Failed initialization.
- Failed disposal.

Errors occurring during startup should prevent the platform from entering the Running state.

---

# Thread Safety

Although most Cublocks services run on the main thread, the registry should be designed to support future worker-based services.

Service registration should occur only during platform initialization.

Service resolution must remain safe throughout application execution.

---

# Service Discovery Rules

Components should follow these rules.

✓ Request services through the registry.

✓ Depend on interfaces.

✓ Keep references only while needed.

✗ Never instantiate services manually.

✗ Never import concrete implementations.

✗ Never bypass the registry.

---

# Example Architecture

```
Workbench
        │
        ▼
Editor Service
        │
        ▼
Service Registry
        │
        ▼
Editor Service Implementation
```

The Workbench knows only the interface.

The implementation can change without affecting the Workbench.

---

# Registry API

Conceptually, the Service Registry provides operations such as:

```
register()

unregister()

get()

has()

dispose()
```

Additional functionality may include:

```
getAll()

replace()

createScope()
```

Future versions may introduce scoped service containers for isolated execution environments.

---

# Future Considerations

As Cublocks grows, the Service Registry may support:

- Service scopes.
- Hot service replacement.
- Remote services.
- Worker-hosted services.
- Distributed services.
- Cloud-backed services.

The registry architecture has been designed to accommodate these future capabilities without changing the public service model.

---

# Summary

The Service Registry is the foundation of the Cublocks Service-Oriented Architecture.

By centralizing service registration and discovery, it enables loose coupling, dependency injection, modularity, and long-term maintainability.

Every major subsystem of the platform—including the Workbench, Plugins, Kernels, Languages, Devices, Toolchains, and UI—relies on the Service Registry to access platform capabilities in a consistent and extensible manner.
