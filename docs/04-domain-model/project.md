# Project

> **Version:** 1.0
> **Domain Object:** Project

---

# Overview

A Project is a self-contained unit of work within a Workspace.

It represents a coherent collection of documents, assets, configuration, and metadata that together achieve a specific objective.

A Project is the primary unit of organization for development activities within the Cublocks Platform.

Projects may represent software applications, robotics programs, engineering experiments, educational activities, or other structured work.

---

# Purpose

The Project exists to:

- Organize related work.
- Group Documents and Assets.
- Define project-specific configuration.
- Provide context for execution.
- Support collaboration and reuse.

The Project establishes the logical boundary of a single development effort.

---

# Mental Model

> **A Project is a complete unit of work.**

A Project is not simply a folder.

It is a conceptual container that groups together everything required to achieve a specific goal.

---

# Responsibilities

A Project is responsible for:

- containing Documents
- referencing Assets
- maintaining Project Metadata
- maintaining Project Configuration
- defining project identity

A Project is not responsible for:

- executing code
- communicating with hardware
- rendering user interfaces
- managing platform infrastructure

---

# Ownership

A Project is owned by exactly one Workspace.

A Project owns:

- Documents
- Project Metadata
- Project Configuration

A Project may reference:

- Assets
- Devices
- External Resources

Ownership does not imply execution responsibility.

---

# Identity

Every Project has a unique identity.

```
ProjectId
```

The identity remains stable throughout the Project lifecycle.

Changing a Project's name or location does not change its identity.

---

# Relationships

A Project:

- belongs to one Workspace
- contains one or more Documents
- references zero or more Assets
- may reference Devices
- may participate in one or more Execution Sessions

Relationship semantics are defined in `relationships.md`.

---

# Lifecycle

```
Created

↓

Opened

↓

Active

↓

Modified

↓

Archived

↓

Deleted
```

Lifecycle transitions are managed by the Workspace Domain.

---

# State

A Project may exist in one of the following states.

```
Closed

↓

Opening

↓

Open

↓

Modified

↓

Saving

↓

Open

↓

Closing

↓

Closed
```

The Project owns its internal state.

Only the Project Capability may modify that state.

---

# Invariants

The following conditions must always be true.

- Every Project belongs to exactly one Workspace.
- Every Project has exactly one identity.
- Every Document belongs to exactly one Project.
- Project ownership is exclusive.
- A Project cannot exist without a Workspace.

---

# Future Evolution

The Project model has been designed to support:

- collaborative projects
- cloud-hosted projects
- template-based projects
- educational projects
- robotics projects
- simulation projects
- multi-language projects

Future capabilities should extend the Project without changing its conceptual definition.

---

# Summary

A Project is the fundamental unit of work within the Cublocks Platform.

It organizes related Documents, Assets, Configuration, and Metadata into a coherent, self-contained structure that supports development, learning, and collaboration.
