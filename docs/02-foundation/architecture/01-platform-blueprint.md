# Platform Blueprint

> **Version:** 1.0
> **Applies To:** Entire Cublocks Platform

---

# Overview

The Platform Blueprint defines the high-level architecture of the Cublocks Platform.

It identifies the major architectural subsystems, their responsibilities, and the relationships between them.

Every subsystem documented within the Cublocks Architecture expands one component of this blueprint.

The blueprint serves as the primary reference for understanding the structure of the platform.

---

# Purpose

The Platform Blueprint exists to:

- Provide a shared understanding of the platform.
- Define subsystem boundaries.
- Establish ownership and responsibilities.
- Guide architectural decisions.
- Support long-term evolution.
- Simplify onboarding for contributors.

Every major architectural decision should align with this blueprint.

---

# Architectural Philosophy

Cublocks is designed as a:

> **Modular, Service-Oriented, Event-Driven Development Platform**

The platform consists of independent subsystems that communicate through well-defined services and events.

No subsystem should require knowledge of another subsystem's internal implementation.

---

# Platform Layers

The Cublocks Platform is organized into multiple architectural layers.

```
+------------------------------------------------------+
|                   User Experience                    |
|------------------------------------------------------|
| UI • Views • Editors • Panels • Workbench           |
+------------------------------------------------------+

+------------------------------------------------------+
|               Platform Capabilities                  |
|------------------------------------------------------|
| Projects • Plugins • Languages • Kernels            |
| Devices • Toolchains                                |
+------------------------------------------------------+

+------------------------------------------------------+
|              Core Platform Services                  |
|------------------------------------------------------|
| Workspace • Commands • Events • Settings            |
| Logging • Configuration • Storage                   |
+------------------------------------------------------+

+------------------------------------------------------+
|               Platform Infrastructure                |
|------------------------------------------------------|
| Dependency Injection • Lifecycle • Registry         |
| Extension Host • IPC • Platform Runtime             |
+------------------------------------------------------+

+------------------------------------------------------+
|              Operating Environment                   |
|------------------------------------------------------|
| Electron • Browser • Node.js • Operating System     |
+------------------------------------------------------+
```

Each layer depends only on the layer directly beneath it.

Lower layers must never depend on higher layers.

---

# Major Platform Subsystems

The Cublocks Platform consists of the following primary subsystems.

---

## Core

The Core provides the infrastructure required by every other subsystem.

Responsibilities include:

- Application lifecycle
- Dependency injection
- Service registry
- Event infrastructure
- Configuration
- Logging

The Core has no knowledge of the user interface.

---

## Services

Services expose the capabilities of the platform.

Examples include:

- Workspace Service
- Editor Service
- Kernel Service
- Device Service
- Language Service
- Project Service

Services provide stable APIs for the rest of the platform.

---

## Workbench

The Workbench represents the interactive development environment.

Responsibilities include:

- Window layout
- Editors
- Panels
- Views
- Navigation
- User interaction

The Workbench consumes services but does not implement platform logic.

---

## Plugin System

The Plugin System enables third-party extensions.

Responsibilities include:

- Extension discovery
- Activation
- Contribution points
- API exposure
- Lifecycle management

Plugins extend the platform without modifying its core.

---

## Kernels

Kernels provide execution environments.

Examples include:

- Pyodide
- MicroPython
- Python
- JavaScript
- Future execution engines

Each kernel implements a common execution interface.

---

## Languages

The Language subsystem provides programming language support.

Responsibilities include:

- Syntax highlighting
- IntelliSense
- Diagnostics
- Formatting
- Code completion
- Language providers

Languages are independent of execution engines.

---

## Devices

The Device subsystem manages hardware communication.

Examples include:

- ESP32
- Arduino
- Raspberry Pi Pico
- Micro:bit
- Future boards

Device communication is abstracted from the rest of the platform.

---

## Toolchains

Toolchains manage compilation, flashing, packaging, and deployment.

Examples include:

- MicroPython
- Arduino CLI
- ESP-IDF
- CircuitPython

Toolchains are responsible for transforming source code into executable artifacts.

---

## Projects

Projects organize development resources.

Responsibilities include:

- Workspace model
- Project model
- File organization
- Assets
- Build configuration
- Templates

Projects provide the foundation for development workflows.

---

## UI

The UI provides visual presentation.

Responsibilities include:

- Components
- Themes
- Menus
- Dialogs
- Notifications
- Accessibility

The UI does not contain business logic.

---

## Electron

Electron provides the desktop runtime.

Responsibilities include:

- Native windows
- File system access
- IPC
- Native menus
- Auto updates

Electron is an implementation detail and should remain isolated from the Core Platform.

---

# Dependency Rules

Subsystems must follow these dependency rules.

```
UI
    ↓

Workbench
    ↓

Services
    ↓

Core
```

The following dependencies are prohibited:

- Core → UI
- Services → Electron
- Kernels → UI
- Devices → Editors
- Plugins → Internal platform implementations

Dependencies should always point toward lower-level abstractions.

---

# Platform Communication

Subsystems communicate using three primary mechanisms.

## Services

Request platform capabilities.

Example:

```
Workspace Service

Kernel Service

Project Service
```

---

## Events

Notify interested components of state changes.

Examples:

```
WorkspaceOpened

ProjectCreated

KernelStarted

DeviceConnected
```

---

## Commands

Represent user or system actions.

Examples:

```
Open Project

Run File

Build Project

Flash Device
```

Each mechanism has a distinct purpose and should not be used interchangeably.

---

# Extensibility

Every subsystem should expose clearly defined extension points where appropriate.

Examples include:

- Plugins
- Languages
- Kernels
- Devices
- Toolchains
- Themes
- Templates

The platform should favor extension over modification.

---

# Architectural Boundaries

Each subsystem owns a specific area of responsibility.

Subsystems should avoid implementing responsibilities that belong elsewhere.

When uncertainty exists, the Platform Blueprint should be consulted before introducing new functionality.

---

# Relationship to Other Documents

The Platform Blueprint provides the context for all subsequent architecture documents.

Each subsystem expands upon its corresponding section of this blueprint.

Examples include:

- `03-core`
- `04-services`
- `05-workbench`
- `06-plugin-system`
- `07-kernels`
- `08-languages`
- `09-devices`
- `10-toolchains`
- `11-projects`
- `12-ui`
- `13-electron`

---

# Summary

The Platform Blueprint defines the overall structure of the Cublocks Platform.

It establishes the architectural boundaries, responsibilities, and relationships that guide the evolution of the platform.

Every subsystem, service, and extension should align with this blueprint, ensuring that Cublocks remains modular, extensible, and maintainable as it grows.
