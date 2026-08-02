# ADR-0002: Runtime Participants

**Status:** Accepted

**Date:** 2026-08-01

---

# Context

The Cublocks Platform consists of numerous independent subsystems including:

- Services
- Workbench
- Plugins
- Kernels
- Languages
- Devices
- Toolchains
- Projects
- User Interface

As the platform evolves, additional subsystems will be introduced.

Examples include:

- AI
- Collaboration
- Cloud
- Simulations
- Classroom
- Robotics

The Platform Runtime requires a mechanism for coordinating subsystem lifecycle without becoming coupled to specific implementations.

---

# Decision

The Platform Runtime shall manage subsystem lifecycle through the concept of **Runtime Participants**.

Every subsystem that participates in the application lifecycle implements the Runtime Participant contract.

The Platform Runtime does not know the concrete type of any participant.

Instead, it coordinates participants through a common lifecycle interface.

---

# Runtime Participant Contract

Every Runtime Participant supports the following lifecycle operations.

```
Initialize()

Start()

Stop()

Dispose()
```

Additional optional lifecycle hooks may be introduced in future versions.

---

# Responsibilities

The Platform Runtime is responsible for:

- Registering participants.
- Determining startup order.
- Initializing participants.
- Starting participants.
- Stopping participants.
- Disposing participants.

Participants are responsible only for their own internal behavior.

---

# Rationale

This architecture provides several advantages.

## Loose Coupling

The Runtime does not depend on specific subsystems.

---

## Extensibility

New platform capabilities can be introduced without modifying the Runtime.

---

## Deterministic Lifecycle

Every participant follows the same lifecycle.

---

## Consistency

Every subsystem behaves similarly during startup and shutdown.

---

## Testability

Individual participants can be tested independently from the Platform Runtime.

---

# Examples

Examples of Runtime Participants include:

```
Workbench

Plugin Host

Kernel Manager

Device Manager

Language Registry

Toolchain Manager

Workspace Manager
```

The Runtime coordinates them uniformly.

---

# Non-Participants

The following objects are not Runtime Participants.

```
Editor

Document

Project

Terminal

View

Panel

Button
```

These objects belong to higher-level subsystems.

---

# Alternatives Considered

## Direct Initialization

The Runtime explicitly creates every subsystem.

Rejected.

Reason:

The Runtime becomes tightly coupled to platform features.

---

## Global Initialization Functions

Each subsystem exposes standalone startup functions.

Rejected.

Reason:

No ownership or lifecycle abstraction.

---

## Reflection-Based Discovery

Automatically discover runtime components.

Deferred.

May be considered for plugin loading in the future.

---

# Consequences

Positive:

- Stable Runtime.
- Better modularity.
- Easier extension.
- Cleaner lifecycle management.

Trade-offs:

- Additional abstraction layer.
- Requires participant registration.

The architectural benefits outweigh the added complexity.

---

# Related Documents

- 03-core/platform-runtime.md
- 03-core/startup.md
- 03-core/lifecycle.md
