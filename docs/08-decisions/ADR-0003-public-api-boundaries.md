# ADR-0003: Public API Boundaries

**Status:** Accepted

**Date:** 2026-08-01

---

# Context

The Cublocks Platform is composed of independent architectural subsystems.

Examples include:

- Core Runtime
- Services
- Workbench
- Plugin System
- Kernels
- Languages
- Devices
- Projects
- UI

As the platform grows, these subsystems will continue to evolve independently.

Allowing one subsystem to directly access another subsystem's implementation creates tight coupling, making future refactoring difficult and increasing architectural complexity.

A mechanism is required to preserve subsystem boundaries.

---

# Decision

Every architectural subsystem shall expose a Public API.

Other subsystems may only depend upon objects exposed through that Public API.

Internal implementation details are private.

Direct imports from another subsystem's internal implementation are prohibited.

---

# Public API

Every subsystem exposes a public contract.

Example:

```
Workbench

public/

IWorkbench

IEditor

IView

WorkbenchEvents

WorkbenchCommands
```

Everything else remains internal.

---

# Internal Implementation

Internal implementation details are not visible outside the subsystem.

Example:

```
Workbench

internal/

DockLayout

ExplorerTree

WorkbenchWindow

EditorHost

LayoutEngine
```

These classes may change at any time.

No external subsystem should depend on them.

---

# Rationale

This decision provides several architectural benefits.

## Encapsulation

Subsystems expose only stable contracts.

---

## Loose Coupling

Implementation changes do not affect consumers.

---

## Refactoring

Internal implementation may evolve without breaking other subsystems.

---

## Maintainability

Subsystem ownership remains clear.

---

## Replaceability

Entire subsystem implementations may be replaced.

---

# Allowed Dependencies

```
Workbench

↓

Workbench Public API
```

```
Kernel

↓

Kernel Public API
```

```
Language

↓

Language Public API
```

---

# Forbidden Dependencies

```
Workbench

↓

Workbench/internal/*
```

```
Kernel

↓

PythonKernel.ts
```

```
Projects

↓

WorkspaceServiceImplementation.ts
```

Consumers should depend only upon public interfaces.

---

# Exceptions

No exceptions are permitted without a superseding Architecture Decision Record.

---

# Consequences

Positive:

- Stable subsystem contracts.
- Better encapsulation.
- Easier testing.
- Independent evolution.
- Cleaner architecture.

Trade-offs:

- Slightly more boilerplate.
- Additional interface definitions.

The long-term architectural benefits outweigh the additional structure.

---

# Related Documents

- 03-core/ownership.md
- engineering/architecture-vocabulary.md
- 04-services
