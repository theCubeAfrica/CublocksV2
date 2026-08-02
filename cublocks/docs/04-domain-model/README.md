# Domain Model

> **Version:** 1.0
> **Subsystem:** Domain Model
> **Layer:** Conceptual Model

---

# Overview

The Domain Model defines the fundamental concepts of the Cublocks Platform.

It answers a simple but essential question:

> **What exists in Cublocks?**

Unlike the Core Runtime, which defines infrastructure, or the Capability Domains, which define behavior, the Domain Model defines the platform's business concepts.

These concepts remain stable regardless of implementation technology.

The Domain Model serves as the common language shared by architects, developers, educators, plugin authors, and contributors.

---

# Purpose

The Domain Model exists to:

- Define the platform vocabulary.
- Eliminate ambiguity.
- Standardize terminology.
- Describe conceptual relationships.
- Support long-term architectural consistency.
- Provide the foundation for Capability Domains.

The Domain Model does not describe implementation.

---

# Mental Model

> **The Domain Model describes what exists.**

Examples include:

- Workspace
- Project
- Document
- Asset
- Execution Session
- Device
- Lesson
- Classroom

These are concepts, not implementations.

---

# Relationship to Other Architecture

```
Foundation

↓

Core Runtime

↓

Domain Model

↓

Capability Domains

↓

Implementation
```

The Core Runtime provides infrastructure.

The Domain Model defines concepts.

Capability Domains provide behavior.

---

# Design Principles

The Domain Model follows several principles.

## Technology Independent

The Domain Model must not depend upon implementation technologies.

---

## Stable

Domain concepts should evolve slowly.

Implementation may change.

Concepts should remain consistent.

---

## Precise

Every concept should have one clear definition.

Ambiguous terminology should be avoided.

---

## Shared Vocabulary

Every architectural subsystem should use the terminology defined by the Domain Model.

---

## Ownership

Every Domain Object has a clearly defined owner.

Ownership follows the Cublocks Ownership Model.

---

# Domain Objects

The initial Domain Model consists of:

| Object            | Purpose                     |
| ----------------- | --------------------------- |
| Workspace         | Root container of user work |
| Project           | Self-contained unit of work |
| Document          | Editable information        |
| Asset             | Supporting resources        |
| Execution Session | Active execution context    |
| Device            | Connected hardware          |
| Lesson            | Educational content         |
| Activity          | Learning activity           |
| Classroom         | Learning environment        |
| Student           | Learner                     |
| Teacher           | Educator                    |

Additional Domain Objects may be introduced through future ADRs.

---

# Relationships

Domain Objects relate to one another through well-defined relationships.

Examples include:

- Workspace contains Projects.
- Projects contain Documents.
- Projects reference Assets.
- Execution Sessions operate on Projects.
- Lessons contain Activities.
- Classrooms contain Students.

Relationships are defined independently of implementation.

---

# Identity

Every Domain Object possesses a unique identity.

Examples:

- WorkspaceId
- ProjectId
- DocumentId
- DeviceId
- LessonId

Identity remains stable throughout the object's lifecycle.

---

# Lifecycle

Every Domain Object defines:

- Creation
- Active use
- Modification
- Archival
- Deletion

Lifecycle details are documented within each Domain Object.

---

# State

Every Domain Object owns its own state.

State follows the Platform State Model defined by the Core Runtime.

---

# Related Documents

- workspace.md
- project.md
- document.md
- relationships.md
- 02-core-runtime
- 04-capability-domains

---

# Summary

The Domain Model defines the shared conceptual language of the Cublocks Platform.

By separating concepts from implementation, Cublocks achieves a stable architectural foundation that supports long-term evolution while remaining independent of specific technologies.
