# Cublocks System Architecture

## From Blocks to Breakthroughs.

---

# Introduction

Cublocks is designed as a modular STEM Development Platform.

Its architecture separates the platform into independent layers, each with a clearly defined responsibility.

This separation allows Cublocks to evolve over many years without requiring large-scale rewrites or tightly coupling unrelated features.

The architecture is intentionally designed to support future expansion into robotics, embedded systems, artificial intelligence, scientific computing, cloud collaboration, and educational content while maintaining a consistent user experience.

---

# Architectural Goals

The Cublocks architecture is designed to satisfy the following goals.

- Modular
- Extensible
- Maintainable
- Testable
- Educational
- Cross-platform
- Plugin-based
- Event-driven

Every architectural decision should reinforce these goals.

---

# Architecture Overview

Cublocks consists of multiple independent layers.

```
┌─────────────────────────────────────────────────────┐
│                Cublocks Desktop                     │
├─────────────────────────────────────────────────────┤
│                 Cublocks Workbench                  │
├─────────────────────────────────────────────────────┤
│                     UI Layer                        │
├─────────────────────────────────────────────────────┤
│                  Feature Layer                      │
├─────────────────────────────────────────────────────┤
│                  Core Services                      │
├─────────────────────────────────────────────────────┤
│                Plugin System                        │
├─────────────────────────────────────────────────────┤
│          Languages • Kernels • Devices              │
├─────────────────────────────────────────────────────┤
│     Electron • Scratch VM • Monaco • Pyodide        │
│      Arduino CLI • Xterm • Blockly • Web APIs       │
└─────────────────────────────────────────────────────┘
```

Each layer has a single responsibility.

Higher layers may depend on lower layers.

Lower layers must never depend on higher layers.

---

# Architectural Layers

## Desktop Layer

Provides platform-specific functionality.

Responsibilities include:

- Electron
- Native File System
- Native Dialogs
- Auto Updates
- USB
- Serial
- Bluetooth
- Native Processes

The Desktop layer never contains business logic.

---

## Workbench Layer

The Workbench represents the IDE itself.

It provides:

- Activity Bar
- Sidebar
- Editors
- Explorer
- Bottom Panel
- Status Bar
- Notifications
- Dialogs

The Workbench coordinates user interaction but does not implement business logic.

---

## UI Layer

The UI renders data.

UI components should remain lightweight.

Responsibilities include:

- Rendering
- User Interaction
- Layout
- Styling

UI components should delegate work to services.

---

## Feature Layer

Features combine multiple services into user-facing functionality.

Examples include:

- Monaco Editor
- Scratch Editor
- Workspace Explorer
- Device Explorer
- Notebook Editor
- Terminal
- Output
- Problems

Features should communicate with the Core through public APIs.

---

## Core Layer

The Core contains the platform's business logic.

It knows nothing about React, Electron, Scratch, or Monaco.

Core services include:

- Application
- EventBus
- PluginManager
- WorkspaceManager
- ProjectManager
- KernelManager
- TerminalManager
- DeviceManager
- ToolchainManager
- LanguageManager
- SettingsManager

The Core represents the heart of Cublocks.

---

## Plugin Layer

Everything that extends Cublocks should do so through plugins.

Examples include:

- Languages
- Editors
- Devices
- Kernels
- Simulators
- AI Providers
- Cloud Providers
- Toolchains

The Plugin System enables Cublocks to evolve without modifying the Core.

---

## Technology Layer

Cublocks builds upon mature technologies rather than reinventing them.

Examples include:

- Scratch VM
- Blockly
- Monaco Editor
- Electron
- Xterm.js
- Pyodide
- Arduino CLI
- Web Serial
- WebUSB
- JupyterLite

These technologies provide implementation.

They do not define the architecture.

---

# Dependency Rules

Dependencies always point downward.

```
Workbench
      ↓
Features
      ↓
Core
      ↓
Plugins
      ↓
Technologies
```

Reverse dependencies are not permitted.

For example:

WorkspaceManager must never import React components.

KernelManager must never import Monaco.

DeviceManager must never import Electron UI.

---

# Communication Model

Cublocks follows an event-driven architecture.

Subsystems should communicate through events whenever practical.

Example:

```
WorkspaceManager

↓

WorkspaceOpened Event

↓

Editor

Explorer

Status Bar

Terminal

Project Manager
```

Components should avoid directly calling unrelated subsystems.

Loose coupling improves maintainability.

---

# Separation of Responsibilities

Each subsystem owns one responsibility.

Examples:

WorkspaceManager

- Files
- Directories
- Search

KernelManager

- Code Execution
- Runtime
- Execution State

TerminalManager

- Interactive Terminal
- Input
- Output

DeviceManager

- Hardware
- Connections
- Upload
- Download

ProjectManager

- Project Lifecycle
- Project Metadata

Subsystems should never absorb responsibilities belonging to another manager.

---

# Plugin Philosophy

Nothing should be hardcoded.

Languages register themselves.

Devices register themselves.

Editors register themselves.

Toolchains register themselves.

The Core simply coordinates them.

This philosophy enables Cublocks to support future technologies without architectural changes.

---

# Workbench Philosophy

Cublocks supports multiple workbenches.

Examples include:

- Scratch Workbench
- Robotics Workbench
- Scientific Computing Workbench
- AI Workbench

Each workbench provides a different user experience while sharing the same Core.

---

# Repository Philosophy

Cublocks uses a monorepo.

Each package should have a single responsibility.

Examples include:

```
cublocks-core

cublocks-workbench

cublocks-editor

cublocks-terminal

cublocks-kernel

cublocks-device

cublocks-workspace

cublocks-ui

plugins/
```

Packages communicate through well-defined APIs rather than internal implementation.

---

# Architecture Principles

Every architectural decision should satisfy these principles.

1. Single Responsibility

Every subsystem owns one concern.

---

2. Modular Design

Everything should be replaceable.

---

3. Progressive Learning

Architecture should support learners from beginner to professional.

---

4. Plugin First

Extend.

Do not modify.

---

5. Event Driven

Communicate through events rather than direct dependencies.

---

6. Core Independence

The Core depends on nothing.

Everything depends on the Core.

---

7. Educational Purpose

Technology exists to improve learning.

Every feature should contribute to education.

---

# North Star

Every architectural decision should answer one question.

> Does this help learners create, explore, and innovate without outgrowing their tools?

If not, the decision should be reconsidered.

---

# Engineering Motto

> **From Blocks to Breakthroughs.**
