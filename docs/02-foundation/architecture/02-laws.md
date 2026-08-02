# The Five Laws of Cublocks Architecture

> **Version:** 1.0
> **Applies To:** Entire Cublocks Platform

---

# Overview

The Five Laws of Cublocks Architecture define the fundamental rules that govern every subsystem, service, runtime participant, and platform capability.

These laws are intended to remain stable over the lifetime of the platform.

Every architectural decision should be evaluated against these laws.

If a proposed design violates one or more of these laws, it should either be redesigned or formally documented through an Architecture Decision Record (ADR).

---

# Purpose

The Five Laws exist to:

- Preserve architectural consistency.
- Prevent architectural drift.
- Simplify design decisions.
- Improve maintainability.
- Provide a common engineering philosophy.
- Guide future contributors.

These laws apply equally to the Core Runtime, Services, Workbench, Plugins, Kernels, Languages, Devices, Toolchains, Projects, UI, and future subsystems.

---

# Law 1 — Ownership

> **Everything has exactly one owner.**

Every significant object, service, runtime participant, state, and responsibility belongs to exactly one architectural owner.

Ownership defines:

- creation
- initialization
- lifecycle
- disposal
- maintenance

Ownership must never be shared.

Consumers may use an object.

Only the owner manages it.

---

## Example

```
Platform Runtime

↓

Runtime Manager

↓

Workbench
```

The Platform Runtime owns the Runtime Manager.

The Runtime Manager owns the Workbench lifecycle.

The Workbench does not own itself.

---

# Law 2 — Communication

> **Subsystems communicate only through Dependency Injection, Commands, and Events.**

Cublocks supports exactly three communication mechanisms.

## Dependency Injection

"I need this capability."

Long-lived relationships.

---

## Commands

"Please perform this action."

Requests for work.

---

## Events

"This has already happened."

Notifications of completed work.

No additional communication mechanisms should be introduced without an Architecture Decision Record.

---

# Law 3 — Encapsulation

> **Every subsystem exposes only its Public API.**

Implementation details remain private.

Consumers depend only on:

- interfaces
- public services
- public events
- public commands
- public providers

Internal implementation should never be imported across subsystem boundaries.

Subsystems evolve independently.

---

# Law 4 — Lifecycle

> **Everything follows a deterministic lifecycle.**

Every Runtime Participant follows the Platform Lifecycle.

```
Created

↓

Registered

↓

Initializing

↓

Initialized

↓

Starting

↓

Running

↓

Stopping

↓

Stopped

↓

Disposed
```

The Runtime Manager coordinates lifecycle transitions.

Participants never manage their own lifecycle independently.

---

# Law 5 — State

> **State belongs to its owner.**

Only the owner may modify state.

All state transitions follow the same sequence.

```
Command

↓

Service

↓

State Change

↓

Event
```

Consumers observe state.

Owners change state.

---

# Applying the Laws

Every architectural decision should be evaluated using the following checklist.

## Ownership

Who owns this component?

---

## Communication

Does it communicate only through:

- Dependency Injection?
- Commands?
- Events?

---

## Encapsulation

Does it expose only a Public API?

---

## Lifecycle

Does it participate correctly in the Platform Lifecycle?

---

## State

Who owns its state?

How is that state changed?

---

# Architectural Review

Every subsystem must satisfy all Five Laws before it is considered architecturally complete.

Violations should be corrected before implementation begins.

If a violation is intentional, it must be documented through an Architecture Decision Record.

---

# Relationship to Other Documents

The Five Laws complement the following architectural documents.

- Platform Blueprint
- Architecture Principles
- Ownership Model
- Platform Lifecycle
- Dependency Injection
- Event System
- Command System

Together they define the architectural philosophy of the Cublocks Platform.

---

# Summary

The Five Laws provide a concise set of architectural rules that guide every design decision within the Cublocks Platform.

By following these laws consistently, the platform remains modular, predictable, extensible, and maintainable while supporting long-term evolution.
