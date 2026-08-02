# Event System

> **Version:** 1.0
> **Subsystem:** Core Runtime
> **Layer:** Platform Infrastructure

---

# Overview

The Event System provides asynchronous communication throughout the Cublocks Platform.

Rather than allowing components to communicate directly, Cublocks uses an Event Bus to publish and observe state changes.

Events describe facts that have already occurred.

They are never requests for work.

The Event System is one of the three communication mechanisms defined by the Cublocks Architecture.

---

# Purpose

The Event System exists to:

- Decouple platform subsystems.
- Notify interested participants of state changes.
- Enable extensibility.
- Reduce direct dependencies.
- Support plugin integration.
- Simplify platform evolution.

The Event System allows new functionality to observe platform behavior without modifying existing components.

---

# Mental Model

> **Events describe facts.**

If something has already happened, it is an Event.

Examples:

```
WorkspaceOpened

ProjectCreated

KernelStarted

DeviceConnected

ThemeChanged
```

---

# Design Principles

The Event System follows several architectural principles.

---

## Events Describe the Past

Events communicate something that has already happened.

Correct:

```
ProjectOpened
```

Incorrect:

```
OpenProject
```

Commands request actions.

Events describe completed actions.

---

## Events Never Return Values

Publishing an event does not expect a response.

Events are notifications.

They are not function calls.

---

## Events Have Many Observers

Any number of Runtime Participants may observe the same event.

Example:

```
ProjectOpened

↓

Workbench

↓

Plugin Host

↓

Recent Files

↓

Telemetry

↓

AI Assistant
```

The publisher does not know who receives the event.

---

## Events Are Immutable

Once published, an Event cannot change.

Event objects should be treated as immutable data.

---

## Events Should Be Small

Events should contain only the information required to describe what occurred.

Large payloads should be avoided.

---

# Event Architecture

```
Publisher

↓

Event Bus

↓

Subscribers
```

The Event Bus routes Events.

It does not interpret them.

---

# Responsibilities

The Event Bus is responsible for:

- publishing events
- subscribing listeners
- unsubscribing listeners
- routing notifications

The Event Bus is **not** responsible for:

- business logic
- validation
- command execution
- dependency resolution

---

# Event Flow

```
Workspace Service

↓

WorkspaceOpened

↓

Event Bus

↓

Workbench

↓

Plugin Host

↓

Explorer

↓

Recent Projects
```

The Workspace Service has no knowledge of its subscribers.

---

# Event Naming

Events should use the past tense.

Correct examples:

```
ProjectOpened

ProjectClosed

KernelStarted

KernelStopped

DeviceConnected

DeviceDisconnected

EditorOpened

EditorClosed

WorkspaceSaved
```

Avoid imperative names.

Incorrect:

```
OpenProject

StartKernel

ConnectDevice
```

These represent Commands rather than Events.

---

# Event Categories

## Platform Events

Examples:

```
PlatformStarting

PlatformReady

PlatformStopping

PlatformDisposed
```

---

## Workspace Events

Examples:

```
WorkspaceOpened

WorkspaceClosed

ProjectAdded

ProjectRemoved
```

---

## Editor Events

Examples:

```
EditorOpened

EditorClosed

DocumentSaved
```

---

## Kernel Events

Examples:

```
KernelStarting

KernelStarted

KernelStopped
```

---

## Device Events

Examples:

```
DeviceDetected

DeviceConnected

DeviceDisconnected
```

---

## UI Events

Examples:

```
ThemeChanged

LayoutChanged

ViewActivated
```

---

# Event Ordering

Events should always reflect reality.

Example:

```
ProjectCreated

↓

ProjectOpened
```

Never:

```
ProjectOpened

↓

ProjectCreated
```

The Event sequence must represent actual state transitions.

---

# Event Ownership

Events belong to the subsystem that publishes them.

Example:

| Event           | Owner             |
| --------------- | ----------------- |
| WorkspaceOpened | Workspace Service |
| KernelStarted   | Kernel Service    |
| DeviceConnected | Device Service    |
| ThemeChanged    | UI                |

Ownership determines:

- naming
- versioning
- documentation

---

# Event Versioning

Events should evolve without breaking existing subscribers.

Breaking changes should create a new event rather than modifying an existing one.

Example:

```
ProjectOpenedV2
```

Versioning should be rare and carefully considered.

---

# Event Lifecycle

```
Created

↓

Published

↓

Observed

↓

Processed

↓

Discarded
```

Events are transient.

They are not persisted unless explicitly required by another subsystem.

---

# Error Handling

A failing subscriber must not prevent other subscribers from receiving an event.

The Event Bus should isolate subscriber failures and report them through the Logging system.

---

# Best Practices

✓ Publish Events after state changes.

✓ Keep payloads minimal.

✓ Use immutable data.

✓ Document every public Event.

✓ Prefer many small Events over one large Event.

✗ Do not use Events for synchronous requests.

✗ Do not mutate Events after publication.

✗ Do not publish implementation details.

---

# Relationship to Commands

Commands and Events serve different purposes.

| Command       | Event                    |
| ------------- | ------------------------ |
| Requests work | Describes completed work |
| Intent        | Fact                     |
| May fail      | Has already occurred     |
| One handler   | Many subscribers         |

---

# Relationship to Services

Services perform work.

Events announce completed work.

Example:

```
Command

↓

Workspace Service

↓

WorkspaceOpened Event

↓

Subscribers
```

---

# Future Evolution

The Event System has been designed to support:

- distributed event buses
- remote participants
- cloud synchronization
- collaborative editing
- event replay
- diagnostics
- event tracing

These capabilities should extend the Event Bus without changing the event model.

---

# Related Documents

- commands.md
- dependency-injection.md
- lifecycle.md
- platform-runtime.md
- ADR-0004: Rule of Three Communication Model

---

# Summary

The Event System enables loosely coupled communication across the Cublocks Platform.

By publishing immutable facts through a centralized Event Bus, the platform achieves extensibility, modularity, and long-term maintainability while preserving clear subsystem boundaries.
