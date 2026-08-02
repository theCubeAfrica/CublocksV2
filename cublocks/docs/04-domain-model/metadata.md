# Metadata Model

> **Version:** 1.0
> **Subsystem:** Domain Model
> **Layer:** Conceptual Model

---

# Overview

The Metadata Model defines how descriptive information is associated with Domain Objects throughout the Cublocks Platform.

Metadata describes an object without defining its identity, content, or runtime state.

Metadata provides context that helps users, services, and tools understand and organize Domain Objects.

The Metadata Model is shared by all Domain Objects.

---

# Purpose

The Metadata Model exists to:

- Describe Domain Objects.
- Support discovery.
- Improve organization.
- Enable search.
- Support filtering.
- Support future collaboration.
- Standardize descriptive information.

Metadata is descriptive rather than operational.

---

# Mental Model

> **Metadata answers the question: "What do we know about this object?"**

Metadata is not:

- Identity
- Content
- Runtime State
- Relationships

It is descriptive information.

---

# Design Principles

## Metadata is Descriptive

Metadata describes an object.

It should never determine its identity.

---

## Metadata is Mutable

Metadata may change throughout the lifetime of an object.

Examples include:

- title
- description
- tags
- author
- thumbnail

Changing metadata does not create a new object.

---

## Metadata is Technology Independent

Metadata should not depend upon:

- file systems
- databases
- storage providers
- user interface technologies

The conceptual meaning remains constant regardless of implementation.

---

## Metadata is Extensible

Every Domain Object may define additional metadata relevant to its domain.

The common Metadata Model establishes the baseline.

---

# Common Metadata

Every Domain Object may expose the following metadata where appropriate.

| Property         | Purpose                             |
| ---------------- | ----------------------------------- |
| Title            | Human-readable name                 |
| Description      | Summary of the object               |
| Created At       | Creation timestamp                  |
| Updated At       | Last modification timestamp         |
| Created By       | Creator                             |
| Last Modified By | Most recent editor                  |
| Tags             | User-defined categorization         |
| Labels           | Platform-defined categorization     |
| Thumbnail        | Visual representation               |
| Version          | Logical revision                    |
| Language         | Primary language (where applicable) |
| Category         | Functional grouping                 |

Not every object is required to implement every property.

---

# Domain-Specific Metadata

Individual Domain Objects may extend the common model.

Examples include:

## Project

- Project Type
- Curriculum
- Target Platform
- Difficulty

---

## Document

- Content Type
- Encoding
- Syntax
- Readability Level

---

## Lesson

- Subject
- Grade Level
- Learning Objectives
- Estimated Duration

---

## Device

- Manufacturer
- Model
- Firmware Version
- Connection Type

---

## Classroom

- Academic Year
- School
- Teacher
- Student Count

---

# Ownership

Metadata belongs to its Domain Object.

Example:

```
Project

owns

Project Metadata
```

Metadata is never shared between unrelated objects.

---

# Metadata vs Identity

Identity answers:

> Which object is this?

Metadata answers:

> What do we know about it?

Example:

```
Identity

ProjectId = P-001
```

```
Metadata

Title = Smart Robot

Difficulty = Beginner

Curriculum = Physics
```

The identity never changes.

The metadata may change.

---

# Metadata vs Content

Metadata describes content.

It is not the content itself.

Example:

```
Metadata

Title

Python Basics
```

```
Content

print("Hello World")
```

---

# Metadata vs State

Metadata is persistent.

State is temporary.

Example:

```
Metadata

Title

Robot Controller
```

```
State

Modified
```

Changing state does not necessarily change metadata.

---

# Metadata vs Relationships

Metadata describes an object.

Relationships describe how objects connect.

Example:

```
Metadata

Tags

Robotics
```

```
Relationship

Project

contains

Documents
```

These concepts are independent.

---

# Search and Discovery

Metadata enables:

- search
- filtering
- sorting
- grouping
- recommendations
- AI indexing

Consumers should search metadata rather than object content whenever possible.

---

# Future Evolution

The Metadata Model supports future capabilities including:

- semantic search
- AI-generated descriptions
- automatic tagging
- multilingual metadata
- classroom analytics
- recommendation systems

Future capabilities should extend the metadata model while preserving its conceptual role.

---

# Related Documents

- identity.md
- workspace.md
- project.md
- document.md
- relationships.md
- state-model.md

---

# Summary

The Metadata Model defines a common, extensible approach to describing Domain Objects throughout the Cublocks Platform.

By separating metadata from identity, content, state, and relationships, Cublocks provides a consistent foundation for organization, search, collaboration, and future platform capabilities.
