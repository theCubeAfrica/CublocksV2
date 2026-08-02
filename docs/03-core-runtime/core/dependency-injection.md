# Dependency Injection

> **Version:** 1.0
> **Subsystem:** Core Runtime
> **Layer:** Platform Infrastructure

---

# Overview

Dependency Injection (DI) is the mechanism by which the Cublocks Platform constructs, connects, and supplies runtime dependencies.

Rather than allowing components to create their own dependencies, the Platform Runtime is responsible for constructing the application's object graph and providing dependencies during object creation.

Cublocks adopts **Explicit Dependency Injection**, where dependencies are provided directly through constructors or initialization methods.

The platform does not rely on reflection, decorators, or runtime metadata to resolve dependencies.

---

# Purpose

Dependency Injection exists to:

- Separate object construction from object behavior.
- Reduce coupling between subsystems.
- Improve testability.
- Support dependency inversion.
- Enable modular architecture.
- Simplify runtime composition.

---

# Design Principles

The Dependency Injection system follows these principles.

---

## Explicit Construction

Dependencies should be visible in constructors.

Example:

```typescript
class Workbench {
  constructor(private readonly context: PlatformContext) {}
}
```

Object creation should always be explicit.

---

## Constructor Injection

Required dependencies are supplied through constructors.

Optional dependencies may be supplied through configuration or initialization methods.

Constructor Injection is the preferred mechanism throughout the platform.

---

## No Service Locator Pattern

Components should not query arbitrary dependencies from the Service Registry.

Instead, dependencies should be supplied by the Platform Runtime during construction.

Preferred:

```typescript
constructor(context: PlatformContext)
```

Discouraged:

```typescript
services.get(...)
services.resolve(...)
```

The Service Registry exists primarily for infrastructure and extensibility, not as a general-purpose dependency locator.

---

## Interface-Based Dependencies

Components depend on interfaces rather than implementations.

Example:

```typescript
IWorkspaceService;
```

instead of

```typescript
WorkspaceService;
```

---

## Platform-Owned Composition

The Platform Runtime is responsible for constructing the application object graph.

Subsystems should not construct other subsystems.

---

# Dependency Graph

The dependency graph flows in one direction.

```
Platform Runtime

↓

Infrastructure

↓

Platform Services

↓

Runtime Participants

↓

Internal Components
```

Dependencies must never point upward.

---

# Platform Context

Every Runtime Participant receives a Platform Context.

```
Platform Context

├── Services
├── Configuration
├── Commands
├── Events
├── Logger
├── Environment
└── Runtime
```

The Platform Context is the standard entry point into platform infrastructure.

---

# Dependency Rules

Dependencies should satisfy the following rules.

✓ Depend on interfaces.

✓ Use constructor injection.

✓ Keep dependencies immutable.

✓ Minimize required dependencies.

✗ Do not construct services directly.

✗ Do not depend on implementations.

✗ Do not access global state.

✗ Do not create circular dependencies.

---

# Dependency Categories

Dependencies generally fall into four categories.

## Infrastructure

Examples:

- Logger
- Configuration
- Event Bus
- Command Bus

---

## Services

Examples:

- Workspace Service
- Project Service
- Kernel Service

---

## Runtime

Examples:

- Platform Context
- Runtime State

---

## Local Components

Examples:

- Layout Engine
- Explorer Model
- Editor Session

Local components are owned internally by the subsystem.

---

# Object Composition

Object creation follows a top-down model.

```
Platform Runtime

↓

Platform Context

↓

Runtime Participants

↓

Internal Components
```

Only owners create their children.

---

# Testing

Explicit Dependency Injection greatly simplifies testing.

Tests may construct components with mock implementations.

Example:

```typescript
const context = new MockPlatformContext();

const workbench = new Workbench(context);
```

No container configuration is required.

---

# Relationship to the Service Registry

Dependency Injection and the Service Registry serve different purposes.

| Dependency Injection     | Service Registry              |
| ------------------------ | ----------------------------- |
| Constructs objects       | Stores services               |
| Provides dependencies    | Locates platform capabilities |
| Compile-time composition | Runtime discovery             |
| Object graph             | Service graph                 |

The two systems complement one another but should not be confused.

---

# Anti-Patterns

The following practices are prohibited.

### Hidden Dependencies

```typescript
const logger = GlobalLogger.instance();
```

---

### Direct Construction

```typescript
const service = new WorkspaceService();
```

---

### Runtime Reflection

```typescript
container.resolve(...)
```

---

### Circular Dependencies

```
A

↓

B

↓

A
```

---

# Future Evolution

The Dependency Injection architecture supports future enhancements including:

- scoped runtime contexts
- child platform instances
- remote services
- headless execution
- multi-window composition

These capabilities should extend the composition model without introducing runtime reflection or hidden dependencies.

---

# Related Documents

- platform-runtime.md
- architecture.md
- ownership.md
- startup.md
- lifecycle.md
- 04-services

---

# Summary

Cublocks uses Explicit Dependency Injection to construct and connect platform components.

By making dependencies visible, immutable, and interface-based, the platform achieves a predictable object graph, improved testability, and strong architectural boundaries while avoiding the complexity of reflection-based dependency injection frameworks.
