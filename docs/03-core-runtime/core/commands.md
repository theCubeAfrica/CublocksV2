# Command System

> **Version:** 1.0
> **Subsystem:** Core Runtime
> **Layer:** Platform Infrastructure

---

# Overview

The Command System provides the primary mechanism for requesting actions within the Cublocks Platform.

Commands represent **intent**.

They allow users, services, plugins, automation, and the user interface to request work without knowing which subsystem performs it.

The Command Bus routes commands to the appropriate handler.

The sender of a command does not need knowledge of the implementation.

---

# Purpose

The Command System exists to:

- Decouple requesters from implementations.
- Standardize platform actions.
- Enable extensibility.
- Support keyboard shortcuts.
- Support menus and toolbars.
- Support automation.
- Support plugins.
- Support AI integrations.

Commands form one of the three communication mechanisms of the Cublocks Platform.

---

# Mental Model

> **Commands request work.**

Examples include:

```
OpenWorkspace

OpenProject

CreateProject

SaveDocument

RunFile

StopExecution

FlashDevice

ConnectDevice

InstallPackage
```

Commands describe **what should happen**, not **how it happens**.

---

# Design Principles

The Command System follows these principles.

---

## Commands Express Intent

Commands represent a desired action.

Correct:

```
RunFile
```

Incorrect:

```
ExecutePythonKernel
```

The implementation is an internal concern.

---

## One Command, One Handler

Each Command has exactly one primary handler.

Many components may issue the same Command.

Example:

```
Ctrl + S

↓

SaveDocument

↓

Document Service
```

The keyboard shortcut, toolbar button, menu item, and AI assistant all invoke the same command.

---

## Commands May Fail

Unlike Events, Commands represent work that has not yet occurred.

Examples of failure include:

- Validation errors
- Permission denied
- Missing project
- Device unavailable
- Build failure

Command handlers should report failures using the platform's error handling and logging systems.

---

## Commands Are Synchronous in Intent

Issuing a Command requests that work begin.

The underlying implementation may perform asynchronous work, but the Command itself represents a single requested action.

---

## Commands Are Discoverable

Every public Command should be registered with the Command Registry.

This enables:

- command palette
- keyboard shortcuts
- menus
- plugins
- automation
- scripting

---

# Command Architecture

```
Command Source

↓

Command Bus

↓

Command Handler

↓

Platform Service

↓

Result
```

The Command Bus coordinates execution.

It does not perform business logic.

---

# Responsibilities

The Command Bus is responsible for:

- registering commands
- discovering commands
- routing commands
- invoking handlers

The Command Bus is not responsible for:

- validation
- business logic
- state management
- event publication

---

# Command Flow

Example:

```
User clicks Run

↓

RunFile Command

↓

Command Bus

↓

Kernel Service

↓

Kernel executes code

↓

FileExecuted Event
```

Commands request work.

Events report completion.

---

# Command Naming

Commands use imperative verbs.

Examples:

```
OpenProject

CloseProject

CreateWorkspace

SaveDocument

RenameFile

DeleteFile

RunFile

BuildProject

FlashDevice

ConnectDevice
```

Avoid names that describe implementation details.

---

# Command Categories

## Platform Commands

Examples:

```
ShutdownPlatform

ReloadWindow

OpenSettings
```

---

## Workspace Commands

Examples:

```
OpenWorkspace

CloseWorkspace

AddProject
```

---

## Project Commands

Examples:

```
CreateProject

DeleteProject

RenameProject
```

---

## Document Commands

Examples:

```
OpenDocument

SaveDocument

CloseDocument
```

---

## Execution Commands

Examples:

```
RunFile

StopExecution

RestartKernel
```

---

## Device Commands

Examples:

```
ConnectDevice

DisconnectDevice

FlashDevice

ResetDevice
```

---

## UI Commands

Examples:

```
ToggleSidebar

OpenCommandPalette

ShowTerminal
```

---

# Command Ownership

Every Command belongs to exactly one subsystem.

Example:

| Command       | Owner             |
| ------------- | ----------------- |
| OpenWorkspace | Workspace Service |
| RunFile       | Kernel Service    |
| FlashDevice   | Device Service    |
| ToggleSidebar | Workbench         |

Ownership defines:

- documentation
- implementation
- versioning
- maintenance

---

# Command Registration

Every public Command must be registered during platform startup.

Registration provides:

- unique identifier
- title
- category
- handler
- optional keyboard shortcut

Commands become available after successful registration.

---

# Command Lifecycle

```
Created

↓

Registered

↓

Invoked

↓

Executing

↓

Completed

↓

Disposed
```

A completed Command may publish one or more Events.

---

# Command Results

Command handlers may return results.

Examples include:

- success
- failure
- created object
- operation summary

Long-running operations should provide progress updates through dedicated progress services or events.

---

# Error Handling

Command failures should:

- return meaningful errors
- log diagnostic information
- avoid partial state changes where possible
- publish failure events only when appropriate

Command execution should never leave the platform in an inconsistent state.

---

# Relationship to Events

Commands and Events complement each other.

```
Command

↓

Service

↓

State Change

↓

Event
```

Commands request work.

Events describe completed work.

---

# Relationship to Services

Command Handlers delegate work to Services.

Example:

```
RunFile

↓

Kernel Service

↓

Execution

↓

KernelStarted Event
```

Commands should not implement business logic directly.

---

# Best Practices

✓ Keep Commands focused.

✓ Use clear, action-oriented names.

✓ Register every public Command.

✓ Validate input before execution.

✓ Delegate work to Services.

✓ Publish Events after successful completion.

✗ Do not expose implementation details.

✗ Do not perform UI work inside Command handlers.

✗ Do not allow multiple handlers for the same Command.

---

# Future Evolution

The Command System supports future capabilities including:

- command macros
- scripting
- automation
- remote execution
- AI-generated workflows
- collaborative actions

These capabilities should extend the Command System without changing the Command model.

---

# Related Documents

- events.md
- dependency-injection.md
- platform-runtime.md
- lifecycle.md
- ADR-0004: Rule of Three Communication Model

---

# Summary

The Command System provides a consistent, implementation-independent mechanism for requesting work throughout the Cublocks Platform.

By representing user and system intent through a centralized Command Bus, the platform achieves loose coupling, extensibility, and a unified interaction model across the Workbench, Services, Plugins, and future platform capabilities.
