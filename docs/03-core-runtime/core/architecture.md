# Core Runtime Architecture

> **Version:** 1.0
> **Subsystem:** Core Runtime
> **Layer:** Platform Infrastructure

---

# Overview

The Core Runtime Architecture defines the internal structure of the Cublocks Platform Runtime.

The Core Runtime is responsible for creating, coordinating, and managing the platform infrastructure upon which every other subsystem depends.

Unlike higher-level subsystems that provide user-facing functionality, the Core Runtime exists solely to provide the execution environment required for the platform.

Every application instance contains exactly one Core Runtime.

---

# Purpose

The Core Runtime Architecture establishes:

- Runtime ownership
- Infrastructure coordination
- Lifecycle management
- Dependency management
- Service discovery
- Platform communication
- Runtime state management

It serves as the foundation of the Cublocks Platform.

---

# Architectural Philosophy

The Core Runtime follows four architectural principles.

## Platform Owns Everything

The Platform Runtime is the root object.

Every subsystem exists because it is created and owned by the Platform Runtime.

---

## Infrastructure Before Features

Infrastructure is initialized before any feature subsystem.

The Runtime provides capabilities.

It does not implement features.

---

## Composition Over Knowledge

The Runtime does not know specific implementations.

Instead it coordinates Runtime Participants.

---

## Deterministic Execution

Startup and shutdown always occur in a predictable order.

Every subsystem follows the same lifecycle.

---

# Runtime Architecture

The Core Runtime consists of several infrastructure components.

```
                           Platform Runtime
                                   │
        ┌──────────────────────────┼──────────────────────────┐
        │                          │                          │
        ▼                          ▼                          ▼
 Runtime Manager            Service Registry         Platform Context
        │                          │                          │
        ▼                          ▼                          ▼
 Lifecycle Manager         Dependency Injection      Configuration
        │                          │                          │
        ▼                          ▼                          ▼
 Event Bus                 Command Bus               Logging
```

Each component has one clearly defined responsibility.

---

# Runtime Components

## Platform Runtime

The root object of the application.

Responsible for:

- startup
- shutdown
- ownership
- coordination

---

## Runtime Manager

Coordinates Runtime Participants.

Responsible for:

- registration
- initialization
- startup
- shutdown
- disposal

The Runtime Manager owns participant lifecycle.

---

## Service Registry

Stores and resolves platform services.

Responsible for:

- registration
- lookup
- lifetime management

---

## Dependency Injection

Creates object graphs.

Responsible for:

- dependency resolution
- constructor injection
- object composition

The Dependency Injection system does not own services.

It only constructs them.

---

## Platform Context

Provides shared infrastructure access.

Examples include:

- Service Registry
- Event Bus
- Command Bus
- Configuration
- Logger

Subsystems receive the Platform Context during construction.

---

## Lifecycle Manager

Coordinates platform state transitions.

Examples:

- Created
- Initializing
- Running
- Stopping
- Disposed

---

## Event Bus

Provides asynchronous communication.

Responsibilities:

- publish events
- subscribe
- unsubscribe

Events describe completed actions.

---

## Command Bus

Coordinates executable actions.

Responsibilities:

- register commands
- execute commands
- discover commands

Commands represent intent.

---

## Configuration

Provides runtime configuration.

Responsibilities include:

- loading
- validation
- change notifications
- persistence

---

## Logging

Provides diagnostics.

Responsibilities include:

- logging
- tracing
- diagnostics
- telemetry hooks

---

# Runtime Relationships

The Runtime coordinates infrastructure.

Infrastructure supports Services.

Services support higher-level subsystems.

```
Platform Runtime

↓

Infrastructure

↓

Platform Services

↓

Workbench

↓

Plugins

↓

Execution

↓

User
```

Dependencies always point downward.

---

# Runtime Participants

The Runtime never creates feature-specific behavior.

Instead it coordinates Runtime Participants.

Examples include:

- Workbench
- Plugin Host
- Language Registry
- Kernel Registry
- Device Registry

Each participant follows the standard Platform Lifecycle.

---

# Platform Context

Every Runtime Participant receives the Platform Context.

```
Platform Context

├── Service Registry
├── Event Bus
├── Command Bus
├── Logger
├── Configuration
├── Environment
├── Runtime
└── Capabilities
```

The Platform Context represents the participant's gateway to platform infrastructure.

Participants should never construct infrastructure components directly.

---

# Runtime Ownership

Ownership within the Core Runtime is explicit.

| Component         | Owned By         |
| ----------------- | ---------------- |
| Runtime Manager   | Platform Runtime |
| Service Registry  | Platform Runtime |
| Event Bus         | Platform Runtime |
| Command Bus       | Platform Runtime |
| Lifecycle Manager | Platform Runtime |
| Configuration     | Platform Runtime |
| Logger            | Platform Runtime |

Ownership is never shared.

---

# Dependency Rules

The Core Runtime enforces the following dependency rules.

Allowed:

```
Runtime

↓

Infrastructure

↓

Services

↓

Participants
```

Forbidden:

```
Service

↓

Platform Runtime
```

```
Workbench

↓

Runtime Manager
```

```
Plugin

↓

Configuration Implementation
```

Dependencies should always target abstractions rather than implementations.

---

# Runtime Communication

The Core Runtime supports three communication mechanisms.

## Services

Used to request capabilities.

---

## Commands

Used to request actions.

---

## Events

Used to announce completed actions.

Each communication mechanism serves a distinct purpose.

---

# Runtime States

The Platform Runtime progresses through the following states.

```
Created

↓

Bootstrapping

↓

Initializing

↓

Starting

↓

Running

↓

Stopping

↓

Disposed
```

The Runtime Manager coordinates participant transitions within these states.

---

# Architectural Benefits

The Core Runtime Architecture provides:

- explicit ownership
- deterministic lifecycle
- loose coupling
- dependency inversion
- platform extensibility
- testability
- modularity
- long-term maintainability

---

# Future Evolution

The architecture supports future capabilities including:

- multi-window execution
- remote runtime
- cloud execution
- headless mode
- embedded runtimes
- runtime diagnostics
- distributed services

The Core Runtime should evolve without affecting higher-level platform capabilities.

---

# Related Documents

- README.md
- platform-runtime.md
- startup.md
- lifecycle.md
- dependency-injection.md
- configuration.md
- events.md
- commands.md

---

# Summary

The Core Runtime Architecture defines the infrastructure that powers the Cublocks Platform.

By separating runtime coordination from platform capabilities and enforcing explicit ownership, deterministic lifecycle management, and service-oriented communication, the Core Runtime provides a stable and extensible foundation for every subsystem within the platform.
