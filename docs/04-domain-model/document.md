# Document

> **Version:** 1.0
> **Domain Object:** Document

---

# Overview

A Document is the fundamental unit of editable information within the Cublocks Platform.

Documents represent knowledge, content, or artifacts that users create, modify, organize, and consume as part of their work.

A Document is independent of how it is stored or rendered.

It represents information rather than persistence.

---

# Purpose

The Document exists to:

- Represent editable information.
- Capture user knowledge.
- Support multiple content types.
- Enable persistence.
- Support collaboration.
- Participate in platform capabilities.

Documents are the primary artifacts manipulated by users.

---

# Mental Model

> **A Document is editable knowledge.**

A Document is not necessarily a file.

A Document exists independently of storage technologies.

---

# Responsibilities

A Document is responsible for:

- storing structured content
- maintaining identity
- maintaining metadata
- tracking version information
- participating in project organization

A Document is not responsible for:

- rendering
- editing
- execution
- persistence mechanisms
- synchronization

Those responsibilities belong to platform capabilities.

---

# Ownership

Every Document belongs to exactly one Project.

Documents own:

- Content
- Metadata
- Revision History (logical)

Documents may reference:

- Assets
- Other Documents
- External Resources

---

# Identity

Every Document has a unique identity.

```
DocumentId
```

Identity remains constant regardless of:

- filename
- location
- title
- storage mechanism

---

# Types

Examples include:

- Python Source
- Blockly Workspace
- Markdown
- Notebook
- Lesson
- Assessment
- Robot Configuration
- Circuit Design
- Image
- JSON
- CSV
- AI Prompt

Additional document types may be introduced without changing the Document model.

---

# Relationships

A Document:

- belongs to one Project
- may reference Assets
- may reference other Documents
- may participate in Execution Sessions
- may contribute to Lessons or Activities

Relationship semantics are defined in `relationships.md`.

---

# Lifecycle

```
Created

↓

Opened

↓

Modified

↓

Saved

↓

Archived

↓

Deleted
```

Lifecycle reflects the conceptual existence of the Document.

Storage-specific behavior belongs to the appropriate capability.

---

# State

A Document may exist in one of the following states.

```
Closed

↓

Opened

↓

Modified

↓

Saving

↓

Saved

↓

Closed
```

Only the owning capability may modify Document state.

---

# Invariants

The following conditions must always be true.

- Every Document belongs to exactly one Project.
- Every Document has exactly one identity.
- A Document exists independently of its storage mechanism.
- A Document's identity never changes.

---

# Future Evolution

The Document model has been designed to support:

- collaborative editing
- cloud storage
- version history
- live synchronization
- generated documents
- virtual documents
- AI-generated content

Future capabilities should extend the Document without changing its conceptual definition.

---

# Summary

A Document is the fundamental unit of editable information within the Cublocks Platform.

It represents user knowledge independently of storage, rendering, or implementation technologies, enabling Cublocks to support a wide range of educational, engineering, and development workflows through a single, consistent abstraction.
