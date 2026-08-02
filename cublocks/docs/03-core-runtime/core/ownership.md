# Ownership Model

> **Version:** 1.0
> **Subsystem:** Core Runtime
> **Layer:** Platform Infrastructure

---

# Overview

The Ownership Model defines how responsibilities, object lifetimes, and relationships are managed throughout the Cublocks Platform.

Every significant runtime object has exactly one owner.

Ownership determines:

- who creates an object,
- who manages its lifecycle,
- who disposes it,
- who is responsible for its correctness.

Clear ownership is essential for maintaining a modular, scalable, and predictable architecture.

---

# Purpose

The Ownership Model exists to:

- Eliminate ambiguous responsibilities.
- Prevent duplicate ownership.
- Define lifecycle boundaries.
- Improve maintainability.
- Simplify debugging.
- Prevent memory leaks.
- Support deterministic shutdown.

Ownership is a core architectural principle of the Cublocks Platform.

---

# Ownership Principles

The platform follows the following ownership principles.

---

## Single Owner

Every runtime object has exactly one owner.

Ownership is never shared.

Example:

```
Platform Runtime

↓

Service Registry
```

The Service Registry has one owner.

---

## Hierarchical Ownership

Ownership forms a hierarchy.

```
Platform Runtime

↓

Runtime Manager

↓

Runtime Participants

↓

Internal Components
```

Destroying an owner automatically destroys everything it owns.

---

## Ownership Implies Lifecycle

If a component owns another component, it is responsible for:

- creation
- initialization
- startup
- shutdown
- disposal

Ownership always includes lifecycle responsibility.

---

## Consumers Do Not Own

Using an object does not imply ownership.

Example:

```
Workbench

↓

Workspace Service
```

The Workbench uses the Workspace Service.

It does not own it.

---

# Ownership Hierarchy

The platform ownership hierarchy is illustrated below.

```
Platform Runtime
│
├── Runtime Manager
├── Service Registry
├── Event Bus
├── Command Bus
├── Configuration
├── Logger
├── Platform Context
│
└── Runtime Participants
        │
        ├── Workbench
        ├── Plugin Host
        ├── Language Registry
        ├── Kernel Registry
        ├── Device Registry
        └── Toolchain Registry
```

Every object belongs somewhere within this hierarchy.

---

# Ownership vs Dependency

Ownership and dependency are different concepts.

Example:

```
Workbench

↓

Workspace Service
```

The Workbench depends on the Workspace Service.

The Platform Runtime owns both.

Dependency does not imply ownership.

---

# Ownership Rules

Every component must answer four questions.

---

## Who creates me?

The owner.

---

## Who initializes me?

The owner.

---

## Who disposes me?

The owner.

---

## Who is responsible for me?

The owner.

---

If these questions cannot be answered clearly, the architecture should be reconsidered.

---

# Ownership Categories

Objects within the platform generally belong to one of the following categories.

---

## Infrastructure

Owned by the Platform Runtime.

Examples:

- Service Registry
- Event Bus
- Command Bus
- Configuration
- Logging

---

## Runtime Participants

Owned by the Runtime Manager.

Examples:

- Workbench
- Plugin Host
- Language Registry
- Device Registry
- Kernel Registry

---

## Services

Owned by the Service Registry.

Examples:

- Workspace Service
- Project Service
- Device Service
- Language Service

---

## Providers

Owned by their corresponding Registry or Host.

Examples:

- Python Provider
- MicroPython Provider
- ESP32 Provider
- Theme Provider

---

## UI Components

Owned by the Workbench.

Examples:

- Explorer
- Editor Area
- Status Bar
- Terminal
- Problems View

---

## Documents

Owned by the Workspace.

Examples:

- Python File
- Scratch Project
- Notebook
- Markdown Document

---

# Ownership Matrix

| Component            | Owner            |
| -------------------- | ---------------- |
| Platform Runtime     | Application      |
| Runtime Manager      | Platform Runtime |
| Service Registry     | Platform Runtime |
| Event Bus            | Platform Runtime |
| Command Bus          | Platform Runtime |
| Platform Context     | Platform Runtime |
| Runtime Participants | Runtime Manager  |
| Services             | Service Registry |
| Providers            | Registry / Host  |
| Projects             | Workspace        |
| Documents            | Project          |
| Editors              | Workbench        |
| Views                | Workbench        |

Ownership should always be explicit.

---

# Lifetime Rules

Objects cannot outlive their owner.

If an owner is disposed, all owned objects must also be disposed.

Example:

```
Workbench

↓

Editors

↓

Documents
```

Closing the Workbench closes all editors.

Editors release their document references.

The Project retains ownership of the documents.

---

# Architectural Benefits

The Ownership Model provides:

- clear responsibilities
- deterministic lifecycle
- predictable cleanup
- reduced coupling
- easier testing
- improved maintainability

---

# Design Review Checklist

When introducing a new component, verify:

- Who owns it?
- What does it own?
- Who depends on it?
- Who disposes it?
- Can ownership ever become ambiguous?
- Does it violate an existing ownership rule?

Every new architectural component should satisfy this checklist.

---

# Related Documents

- README.md
- platform-runtime.md
- lifecycle.md
- architecture.md
- 02-architecture/01-platform-blueprint.md

---

# Summary

The Ownership Model defines the structural responsibilities of the Cublocks Platform.

By ensuring that every object has a single, well-defined owner, the platform achieves deterministic lifecycles, clear responsibilities, and a maintainable architecture that can evolve without introducing ambiguity or hidden dependencies.
