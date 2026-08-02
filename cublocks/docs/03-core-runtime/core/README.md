# Core Runtime

> **Version:** 1.0
> **Subsystem:** Core Runtime
> **Layer:** Platform Infrastructure

---

# Overview

The Core Runtime is the foundational subsystem of the Cublocks Platform.

It is responsible for creating, initializing, coordinating, and shutting down the platform. Every other subsystem—including Services, Workbench, Plugins, Kernels, Languages, Devices, Projects, and the UI—depends on the Core Runtime.

Unlike feature-oriented subsystems, the Core Runtime does not provide user-facing functionality. Instead, it supplies the infrastructure required for the platform to exist and operate.

The Core Runtime is the first subsystem to start and the last subsystem to stop.

---

# Purpose

The purpose of the Core Runtime is to establish a stable execution environment for the Cublocks Platform.

It provides:

- Platform startup
- Platform shutdown
- Dependency management
- Lifecycle coordination
- Service initialization
- Event infrastructure
- Command infrastructure
- Configuration management
- Logging infrastructure
- Runtime state management

The Core Runtime serves as the operating foundation upon which the remainder of the platform is built.

---

# Responsibilities

The Core Runtime owns the following responsibilities:

- Platform lifecycle
- Runtime initialization
- Runtime shutdown
- Dependency Injection
- Service Registry
- Event Bus
- Command Bus
- Configuration loading
- Logging
- Runtime state
- Platform environment detection

No other subsystem should implement these responsibilities.

---

# Non-Responsibilities

The Core Runtime intentionally does **not** provide:

- User interface
- Editors
- Views
- Panels
- Project management
- Code execution
- Language support
- Device communication
- Plugin functionality

These capabilities belong to higher-level subsystems.

---

# Architectural Position

The Core Runtime forms the lowest logical layer of the Cublocks Platform.

```
UI

↓

Workbench

↓

Platform Services

↓

Core Runtime

↓

Operating Environment
```

All dependencies flow toward the Core Runtime.

The Core Runtime never depends on higher-level subsystems.

---

# Major Components

The Core Runtime consists of several infrastructure components.

- Platform Runtime
- Lifecycle Manager
- Service Registry
- Dependency Injection Container
- Event Bus
- Command Bus
- Configuration Manager
- Logging Manager
- Runtime State Manager

Each component has a clearly defined responsibility.

---

# Runtime Ownership

The Core Runtime owns:

- Platform startup
- Platform shutdown
- Runtime coordination
- Infrastructure services
- Runtime configuration
- Dependency resolution

The Core Runtime does not own user workflows or feature-specific behavior.

---

# Relationships

The Core Runtime provides infrastructure to:

- Platform Services
- Workbench
- Plugin System
- Kernels
- Languages
- Devices
- Toolchains
- Projects
- UI
- Electron Integration

Every subsystem depends on the Core Runtime, either directly or indirectly.

---

# Design Principles

The Core Runtime follows several principles:

- Infrastructure before features.
- Interface-first design.
- Loose coupling.
- Dependency Injection.
- Event-driven communication.
- Deterministic startup.
- Deterministic shutdown.
- Minimal global state.
- Platform independence.

---

# Documents

This subsystem is divided into the following documents.

| Document                | Purpose                     |
| ----------------------- | --------------------------- |
| vision.md               | Why the Core Runtime exists |
| architecture.md         | Internal architecture       |
| startup.md              | Platform startup sequence   |
| lifecycle.md            | Runtime lifecycle           |
| platform-runtime.md     | Runtime responsibilities    |
| dependency-injection.md | Dependency resolution       |
| configuration.md        | Configuration management    |
| logging.md              | Logging infrastructure      |
| events.md               | Event system                |
| commands.md             | Command system              |
| state.md                | Runtime state management    |
| future.md               | Future evolution            |

---

# Related Architecture

This subsystem is closely related to:

- 02-architecture
- 04-services
- decisions/
- engineering/

---

# Summary

The Core Runtime is the foundation of the Cublocks Platform.

It establishes the execution environment, coordinates the platform lifecycle, and provides the infrastructure required by every other subsystem.

A stable and well-defined Core Runtime is essential to achieving Cublocks' goals of modularity, extensibility, and long-term maintainability.
