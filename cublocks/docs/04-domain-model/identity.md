# Identity Model

> **Version:** 1.0
> **Subsystem:** Domain Model
> **Layer:** Conceptual Model

---

# Overview

The Identity Model defines how Domain Objects are uniquely identified throughout the Cublocks Platform.

Identity is independent of:

- names
- locations
- storage mechanisms
- presentation

An object's identity remains stable for its entire lifecycle.

Identity enables reliable references, collaboration, synchronization, versioning, and distributed operation.

---

# Purpose

The Identity Model exists to:

- uniquely identify Domain Objects
- support stable references
- prevent ambiguity
- enable synchronization
- support cloud services
- support collaboration
- simplify relationships

---

# Mental Model

> **Identity answers the question: "Which object is this?"**

Identity does **not** answer:

- Where is it stored?
- What is its name?
- What does it contain?
- How is it displayed?

---

# Design Principles

## Identity is Immutable

Once assigned, an identity never changes.

Examples:

Changing

- filename
- title
- project name
- workspace location

must never change identity.

---

## Identity is Unique

Every object has exactly one identity.

No two objects may share the same identity within the same platform instance.

---

## Identity is Independent

Identity must not depend upon:

- file paths
- URLs
- display names
- database keys
- storage providers

These may change.

Identity does not.

---

## Identity is Opaque

Consumers should treat identities as opaque values.

The structure of an identity should never be relied upon.

---

# Identity Types

Every major Domain Object defines its own identity type.

Examples include:

```
WorkspaceId

ProjectId

DocumentId

AssetId

ExecutionSessionId

DeviceId

LessonId

ActivityId

AssessmentId

StudentId

TeacherId

ClassroomId
```

Identity types are intentionally distinct.

A `ProjectId` must never be used where a `DocumentId` is expected.

---

# Identity Ownership

The owner of a Domain Object is responsible for assigning its identity.

Examples:

| Object | Identity Assigned By |
|----------|----------------------|
| Workspace | Workspace Capability |
| Project | Workspace Capability |
| Document | Project Capability |
| Device | Device Capability |
| Lesson | Education Capability |

Identity assignment is a responsibility of the owning capability.

---

# Relationships

Relationships reference identities rather than implementations.

Example:

```
Workspace

contains

ProjectId
```

rather than

```
Workspace

contains

Project Object
```

This enables loose coupling and future distributed execution.

---

# Lifetime

Identity exists for the lifetime of the object.

```
Object Created

↓

Identity Assigned

↓

Object Modified

↓

Object Archived

↓

Object Deleted
```

Identity remains constant throughout every stage.

---

# Identity vs Name

Identity and names are different concepts.

Example:

```
DocumentId

↓

Lesson 1

↓

Introduction to Robotics

↓

Robot Basics
```

The name changes.

The identity does not.

---

# Identity vs Location

Identity is independent of location.

Example:

```
Workspace A

↓

Project X

↓

Project moved

↓

Workspace B
```

The Project identity remains unchanged.

---

# Identity vs Version

Versions describe historical revisions.

Identity describes the object itself.

Example:

```
DocumentId

↓

Version 1

↓

Version 2

↓

Version 3
```

The Document has one identity across all versions.

---

# Identity Rules

The following rules apply.

✓ Every Domain Object has exactly one identity.

✓ Identity is immutable.

✓ Identity is unique.

✓ Identity is independent of storage.

✓ Identity is independent of presentation.

✓ Relationships reference identities.

---

# Anti-Patterns

Avoid using:

```
Filename
```

as identity.

---

Avoid using:

```
Path
```

as identity.

---

Avoid using:

```
Display Name
```

as identity.

---

Avoid generating new identities when renaming an object.

---

# Future Evolution

The Identity Model supports:

- cloud synchronization
- distributed runtimes
- collaborative editing
- remote execution
- version history
- audit trails
- AI context persistence

Future capabilities should extend identity usage without changing its principles.

---

# Related Documents

- workspace.md
- project.md
- document.md
- relationships.md
- state-model.md

---

# Summary

The Identity Model establishes a consistent, immutable, and technology-independent approach to identifying Domain Objects within the Cublocks Platform.

By separating identity from names, locations, and storage, Cublocks enables reliable references, collaboration, synchronization, and long-term architectural stability.