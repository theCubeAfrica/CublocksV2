# Event Bus

## From Blocks to Breakthroughs.

---

# Purpose

The Event Bus is the communication backbone of the Cublocks Platform.

Its purpose is to allow independent subsystems to communicate without introducing direct dependencies.

Instead of calling one another directly, components publish and subscribe to events.

This creates a loosely coupled architecture that is easier to extend, test, and maintain.

---

# Why an Event Bus?

Without an Event Bus, platform components gradually become tightly coupled.

Example:

WorkspaceManager

↓

Editor

↓

Terminal

↓

Kernel

↓

Status Bar

↓

Toolbar

↓

Explorer

Every new feature introduces more dependencies.

Eventually the architecture becomes difficult to understand and modify.

The Event Bus eliminates this problem.

---

# Philosophy

Components should communicate through events.

Components should not know who receives those events.

The sender broadcasts information.

Interested listeners decide whether to react.

---

# Responsibilities

The Event Bus is responsible for:

- Publishing events
- Subscribing to events
- Removing listeners
- Broadcasting platform messages
- Supporting asynchronous communication

The Event Bus is not responsible for implementing business logic.

---

# Architecture

```

Publisher

↓

Event Bus

↓

Subscribers

```

The publisher does not know who is listening.

Subscribers do not know who published the event.

---

# Event Lifecycle

```

Subsystem

↓

Create Event

↓

Publish

↓

Event Bus

↓

Subscribers

↓

Handle Event

```

After delivery, the Event Bus forgets the event.

Events are transient.

---

# Event Structure

Every event should contain:

```
id

type

timestamp

source

payload
```

Example

```
{
    id,
    type,
    timestamp,
    source,
    payload
}
```

---

# Naming Convention

Events should describe something that has already happened.

Examples:

WorkspaceOpened

WorkspaceClosed

FileCreated

FileDeleted

ProjectLoaded

DeviceConnected

DeviceDisconnected

KernelStarted

KernelStopped

ExecutionFinished

TerminalInputReceived

LanguageChanged

PluginLoaded

Avoid command-style names such as:

OpenWorkspace

DeleteFile

ConnectDevice

Commands request actions.

Events describe completed actions.

---

# Event Categories

Platform Events

Workspace Events

Project Events

Device Events

Kernel Events

Language Events

Terminal Events

Workbench Events

Plugin Events

AI Events

Future categories may be added without modifying existing components.

---

# Examples

When a workspace is opened.

```

WorkspaceManager

↓

WorkspaceOpened

↓

Event Bus

↓

Explorer refreshes

↓

Status Bar updates

↓

Terminal changes directory

↓

Project Manager updates

↓

AI indexes project

```

WorkspaceManager never imports any of these systems.

---

When a device connects.

```

DeviceManager

↓

DeviceConnected

↓

Event Bus

↓

Toolbar updates

↓

Status Bar updates

↓

Terminal enables upload

↓

Device Explorer refreshes

```

---

# Dependency Rules

Every subsystem may depend on the Event Bus.

The Event Bus depends on no subsystem.

The Event Bus should remain completely independent.

---

# Design Principles

Events represent facts.

Events never represent intentions.

Events are immutable.

Events should contain enough information for subscribers to react.

Events should remain lightweight.

---

# Future Evolution

Future versions may support:

- Event priorities
- Event history
- Event replay
- Remote events
- Distributed events
- Debug tracing

The public Event Bus API should remain stable.

---

# Engineering Motto

> **From Blocks to Breakthroughs.**
