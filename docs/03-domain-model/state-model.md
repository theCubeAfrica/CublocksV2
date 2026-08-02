# Domain State Model

> **Version:** 1.0
> **Subsystem:** Domain Model
> **Layer:** Conceptual Model

---

# Overview

The Domain State Model defines how Domain Objects represent their current condition throughout their lifecycle.

State describes the condition of an object at a specific point in time.

Unlike the Runtime State Model, which describes platform execution, the Domain State Model describes the business condition of conceptual objects such as Workspaces, Projects, Documents, Lessons, Devices, and Classrooms.

Every Domain Object owns its own state.

---

# Purpose

The Domain State Model exists to:

- Standardize object state.
- Define valid state transitions.
- Preserve consistency.
- Support collaboration.
- Enable validation.
- Simplify future synchronization.

---

# Mental Model

> **State answers the question: "What condition is this object currently in?"**

State is not:

- Identity
- Metadata
- Content
- Relationships

State changes over time.

Identity does not.

---

# Design Principles

## State Belongs to the Object

Every Domain Object owns its own state.

No other object may modify that state directly.

State changes occur only through the owning Capability.

---

## State is Observable

Consumers may observe state.

Consumers must never mutate another object's state directly.

---

## State is Explicit

Every state transition must be intentional.

Hidden or implicit transitions should be avoided.

---

## State is Finite

Every Domain Object should define a finite set of valid states.

Undefined states are prohibited.

---

## State Supports Validation

Invalid state transitions should be rejected before they occur.

---

# State Ownership

| Domain Object | State Owner          |
| ------------- | -------------------- |
| Workspace     | Workspace Capability |
| Project       | Project Capability   |
| Document      | Document Capability  |
| Device        | Device Capability    |
| Lesson        | Lesson Capability    |
| Classroom     | Classroom Capability |

The Capability manages state.

The Domain Object represents state.

---

# State Lifecycle

A typical Domain Object follows this conceptual lifecycle.

```
Created

↓

Active

↓

Modified

↓

Archived

↓

Deleted
```

Individual Domain Objects may extend this lifecycle with additional states.

---

# Example States

## Workspace

```
Closed

↓

Opening

↓

Open

↓

Closing
```

---

## Project

```
Closed

↓

Open

↓

Modified

↓

Saving

↓

Open
```

---

## Document

```
Closed

↓

Open

↓

Modified

↓

Saving

↓

Saved
```

---

## Lesson

```
Draft

↓

Review

↓

Published

↓

Archived
```

---

## Device

```
Disconnected

↓

Connecting

↓

Connected

↓

Disconnecting
```

---

# State Transitions

Every transition should satisfy the following rules.

✓ Valid

✓ Explicit

✓ Observable

✓ Atomic

Invalid transitions should never occur.

---

# State Transition Pattern

Every state transition follows the same conceptual flow.

```
Use Case

↓

Command

↓

Capability

↓

State Change

↓

Event
```

This aligns with the Cublocks Communication Model.

---

# State vs Runtime

The Domain State Model and Runtime State Model are complementary.

| Runtime State        | Domain State      |
| -------------------- | ----------------- |
| Platform Running     | Project Open      |
| Service Initializing | Document Modified |
| Runtime Stopping     | Lesson Published  |

Runtime State describes execution.

Domain State describes business objects.

---

# Invariants

The following conditions must always be true.

- Every Domain Object has exactly one current state.
- State belongs to exactly one owner.
- Invalid transitions are rejected.
- State changes are observable.
- State changes do not affect identity.

---

# Future Evolution

The Domain State Model has been designed to support:

- collaborative editing
- conflict resolution
- offline synchronization
- audit history
- distributed execution
- version-aware state

Future capabilities should extend the state model without changing its conceptual principles.

---

# Related Documents

- identity.md
- metadata.md
- relationships.md
- workspace.md
- project.md
- document.md
- 02-core-runtime/state.md

---

# Summary

The Domain State Model provides a consistent approach to representing the condition of Domain Objects throughout the Cublocks Platform.

By separating Domain State from Runtime State and assigning ownership to the corresponding Capability, Cublocks achieves predictable behavior, strong encapsulation, and a stable conceptual model that supports future collaboration and distributed operation.
