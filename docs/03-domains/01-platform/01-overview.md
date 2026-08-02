# Services Overview

> **Version:** Draft 1.0
> **Applies To:** Cublocks Platform
> **Layer:** Platform Services

---

# Overview

Services are the primary mechanism through which functionality is exposed throughout the Cublocks platform.

Rather than allowing components to communicate directly with one another, Cublocks adopts a **Service-Oriented Architecture (SOA)** where platform capabilities are encapsulated behind well-defined service interfaces.

This approach promotes loose coupling, modularity, extensibility, and testability while allowing every subsystem of the platform to evolve independently.

The Workbench, Plugins, Editors, Kernels, Devices, Toolchains, and UI components all rely on services to perform operations.

Services form the backbone of the Cublocks Platform.

---

# Goals

The Service Architecture has several primary objectives:

- Separate implementation from consumption.
- Reduce dependencies between platform components.
- Provide stable APIs for platform features.
- Enable dependency injection.
- Support replacement and extension of implementations.
- Improve maintainability and scalability.
- Enable testing through mock implementations.
- Allow plugins to consume platform functionality safely.

---

# Why Services?

Without services, components tend to communicate directly.

```
Explorer
    ↓
Workspace
    ↓
Editor
    ↓
Kernel
```

As the application grows, these direct dependencies create tight coupling, making the system increasingly difficult to maintain.

Cublocks instead uses service abstraction.

```
Explorer
    ↓
Workspace Service

Editor
    ↓
Editor Service

Run Command
    ↓
Kernel Service
```

Each component only depends on the service interface rather than the implementation itself.

---

# What is a Service?

A service is a long-lived platform component responsible for providing a specific capability to the rest of the system.

Examples include:

- Opening projects
- Managing editors
- Executing code
- Connecting devices
- Managing themes
- Reading settings
- Logging messages

A service exposes an API while hiding its internal implementation.

---

# Service Characteristics

Every service in Cublocks should:

- Have a single responsibility.
- Expose a clearly defined interface.
- Be registered with the Service Registry.
- Be discoverable by other components.
- Avoid direct knowledge of the UI.
- Be reusable across the platform.
- Be independent from concrete implementations whenever possible.

---

# Services vs Managers

Cublocks distinguishes between **Services** and **Managers**.

## Services

Services expose platform functionality.

Examples:

- WorkspaceService
- KernelService
- DeviceService
- EditorService

Services answer the question:

> **"What functionality does the platform provide?"**

---

## Managers

Managers coordinate or maintain collections of objects.

Examples:

- KernelManager
- ExtensionManager
- WindowManager
- LayoutManager

Managers answer the question:

> **"How are objects organized and controlled?"**

Managers are often used internally by services.

Example:

```
Kernel Service
        │
        ▼
Kernel Manager
        │
        ▼
MicroPython Kernel
Pyodide Kernel
CircuitPython Kernel
```

The Workbench communicates only with the Kernel Service.

The Kernel Service delegates execution to the Kernel Manager.

---

# Services vs Plugins

Services and Plugins have different responsibilities.

| Services | Plugins |
|----------|----------|
| Part of the platform | Extend the platform |
| Always available | Optional |
| Provide APIs | Consume APIs |
| Core infrastructure | Feature additions |

Plugins should never bypass services to communicate directly with platform components.

---

# Service Registration

Every service must be registered with the Service Registry during platform startup.

```
Application

↓

Create Service Registry

↓

Register Core Services

↓

Initialize Services

↓

Load Plugins

↓

Start Workbench
```

Services become available to the rest of the platform only after successful registration.

---

# Service Discovery

Components should never instantiate services directly.

Instead, services are requested from the Service Registry.

Example:

```typescript
const workspace = services.get(IWorkspaceService);
```

This allows implementations to be replaced without affecting consumers.

---

# Dependency Injection

Cublocks uses dependency injection to resolve service dependencies.

Instead of writing:

```typescript
const kernel = new KernelService();
```

Components should request the service from the platform.

```typescript
const kernel = services.get(IKernelService);
```

Benefits include:

- Loose coupling
- Easier testing
- Swappable implementations
- Reduced circular dependencies
- Cleaner architecture

---

# Service Lifetime

Most services exist for the lifetime of the application.

Typical lifecycle:

```
Created

↓

Registered

↓

Initialized

↓

Running

↓

Disposed
```

Services should release all allocated resources during disposal.

---

# Service Categories

Cublocks organizes services into several categories.

## Platform Services

Provide infrastructure required by the platform.

Examples:

- ConfigurationService
- LoggingService
- EventService
- CommandService
- NotificationService
- ThemeService

---

## Workspace Services

Manage user projects and files.

Examples:

- WorkspaceService
- ProjectService
- FileService
- RecentFilesService

---

## Editor Services

Provide editing functionality.

Examples:

- EditorService
- DocumentService
- TabService
- LayoutService

---

## Development Services

Support software development workflows.

Examples:

- KernelService
- LanguageService
- DeviceService
- ToolchainService
- DebuggerService

---

## Platform Integration Services

Connect Cublocks with the host environment.

Examples:

- StorageService
- SettingsService
- ExtensionService
- AIService
- UpdateService

---

# Design Principles

Every service should follow these principles.

## Single Responsibility

Each service should solve one problem well.

---

## Interface First

Consumers depend on interfaces rather than implementations.

---

## Stateless When Possible

Avoid unnecessary internal state.

State should be owned only when required.

---

## Event Driven

Services communicate important changes using the Event Bus.

Example:

```
ProjectOpened

KernelStarted

DeviceConnected

ThemeChanged
```

---

## No UI Dependencies

Services should never depend on UI components.

The UI depends on services—not the other way around.

---

## Replaceable Implementations

A service implementation should be replaceable without changing its consumers.

---

# Best Practices

Services should:

- Be platform independent.
- Avoid global variables.
- Avoid static state.
- Expose minimal APIs.
- Use events for notifications.
- Validate inputs.
- Handle failures gracefully.
- Dispose resources correctly.

---

# Future Considerations

As Cublocks evolves, additional service categories may be introduced, including:

- Cloud Services
- Collaboration Services
- AI Services
- Classroom Services
- Marketplace Services
- Telemetry Services

The Service-Oriented Architecture ensures these capabilities can be added without disrupting existing components.

---

# Summary

The Service Architecture is one of the foundational pillars of the Cublocks platform.

By encapsulating platform functionality behind well-defined service interfaces, Cublocks achieves a modular, scalable, and extensible architecture that supports long-term growth while maintaining clear separation of responsibilities.

Every major subsystem of the platform relies on services to communicate, ensuring consistency, maintainability, and flexibility across the entire ecosystem.