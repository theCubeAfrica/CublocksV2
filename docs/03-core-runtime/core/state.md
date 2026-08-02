# Platform State Model

> **Version:** 1.0
> **Subsystem:** Core Runtime
> **Layer:** Platform Infrastructure

---

# Overview

The Platform State Model defines how state is represented, owned, modified, and observed throughout the Cublocks Platform.

State represents the current condition of the platform and its subsystems.

Every significant subsystem owns its own state and is solely responsible for maintaining its consistency.

The Platform Runtime coordinates subsystem lifecycles, but it does not own the internal state of those subsystems.

---

# Purpose

The Platform State Model exists to:

- Define state ownership.
- Prevent conflicting state modifications.
- Support predictable behavior.
- Improve debugging.
- Enable extensibility.
- Support future persistence.
- Standardize state transitions.

---

# Mental Model

> **State belongs to the owner.**

Ownership determines who may modify state.

Other components may observe state.

They must never modify it directly.

---

# Design Principles

The Platform State Model follows these principles.

---

## Single Owner

Every piece of state has exactly one owner.

Examples:

| State           | Owner             |
| --------------- | ----------------- |
| Platform State  | Platform Runtime  |
| Workspace State | Workspace Service |
| Project State   | Project           |
| Kernel State    | Kernel Service    |
| Device State    | Device Service    |
| Layout State    | Workbench         |
| Theme State     | UI                |

Ownership is never shared.

---

## Commands Change State

State changes begin with a Command.

Example:

```
SaveDocument

↓

Document Service

↓

Document Saved

↓

DocumentSaved Event
```

---

## Services Own State

Only the owning Service or Runtime Participant may modify its state.

Example:

```
Workspace Service

↓

Workspace State
```

The Workbench may observe Workspace State.

It must not modify it directly.

---

## Events Announce State Changes

After state changes successfully complete, Events are published.

Example:

```
Kernel Started

↓

KernelStarted Event
```

The Event reports the new state.

It does not change the state.

---

## State Is Observable

State owners may expose read-only views of their current state.

Consumers should observe state through public APIs rather than accessing implementation details.

---

## State Should Be Predictable

Every state transition should be explicit and deterministic.

Hidden or implicit state transitions should be avoided.

---

# State Architecture

```
Command

↓

Service

↓

State Change

↓

Event

↓

Observers
```

Only the Service modifies state.

Everything else observes it.

---

# Platform State

The Platform Runtime owns the global Platform State.

Possible states include:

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

Only the Platform Runtime may transition between these states.

---

# Runtime Participant State

Each Runtime Participant maintains its own lifecycle state.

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

The Runtime Manager coordinates these transitions.

---

# Workspace State

Example:

```
No Workspace

↓

Workspace Opening

↓

Workspace Open

↓

Workspace Closing

↓

No Workspace
```

Workspace Services own these transitions.

---

# Project State

Example:

```
Created

↓

Loaded

↓

Modified

↓

Saved

↓

Closed
```

Projects manage their own internal state.

---

# Document State

Example:

```
Opened

↓

Modified

↓

Saved

↓

Closed
```

Documents expose state through the Document API.

Editors display the state but do not own it.

---

# Kernel State

Example:

```
Idle

↓

Starting

↓

Running

↓

Busy

↓

Idle

↓

Stopping

↓

Stopped
```

Kernel Services own execution state.

---

# Device State

Example:

```
Disconnected

↓

Detecting

↓

Connecting

↓

Connected

↓

Disconnecting

↓

Disconnected
```

Device Services own connection state.

---

# UI State

The Workbench owns user interface state.

Examples include:

- active editor
- open panels
- layout
- selected project
- focused view

The UI reflects platform state but does not own business state.

---

# State Transitions

State transitions must satisfy the following rules.

✓ Explicit

✓ Predictable

✓ Atomic

✓ Observable

Invalid transitions should be rejected.

---

# Immutable Snapshots

Where appropriate, state should be exposed as immutable snapshots.

Consumers should never modify shared state directly.

This reduces accidental side effects and simplifies debugging.

---

# State Synchronization

When state changes:

1. The owner updates the state.
2. Validation completes.
3. Events are published.
4. Observers update themselves.

State should never be synchronized by directly modifying another subsystem.

---

# State Ownership Matrix

| State     | Owner             | Observers           |
| --------- | ----------------- | ------------------- |
| Platform  | Platform Runtime  | All                 |
| Workspace | Workspace Service | Workbench, Plugins  |
| Project   | Project           | Workspace           |
| Document  | Project           | Editors             |
| Kernel    | Kernel Service    | Workbench, Debugger |
| Device    | Device Service    | Workbench           |
| Theme     | UI                | All UI Components   |

---

# Anti-Patterns

The following practices are prohibited.

## Shared Mutable State

```
Global.currentProject
```

---

## Cross-Subsystem Mutation

```
Workbench

↓

Modify Workspace State
```

---

## Hidden State Changes

State should never change without a corresponding Command or internal lifecycle transition.

---

## Duplicate Ownership

Two subsystems must never own the same state.

---

# Relationship to the Rule of Three

The Platform State Model follows the Rule of Three.

```
Dependency Injection

↓

Provides access to state owners

↓

Command

↓

Requests state change

↓

Service

↓

Updates state

↓

Event

↓

Announces completed change
```

Every state transition follows this sequence.

---

# Future Evolution

The Platform State Model supports future capabilities including:

- persistent sessions
- collaborative editing
- cloud synchronization
- distributed runtimes
- state replay
- time-travel debugging
- offline recovery

These capabilities should build upon the existing ownership model without changing its core principles.

---

# Related Documents

- ownership.md
- lifecycle.md
- commands.md
- events.md
- dependency-injection.md

---

# Summary

The Platform State Model establishes a consistent approach to state ownership and state transitions across the Cublocks Platform.

By ensuring that every state has a single owner and that all state changes follow the Command → Service → State → Event workflow, Cublocks achieves predictable behavior, strong encapsulation, and a scalable architecture suitable for long-term evolution.
