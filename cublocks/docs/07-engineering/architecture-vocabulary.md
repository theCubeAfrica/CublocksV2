# Architecture Vocabulary

> **Version:** 1.0
> **Applies To:** Entire Cublocks Platform

---

# Overview

The Cublocks Platform defines a shared architectural vocabulary.

Every architectural concept has a specific meaning and should be used consistently throughout the platform.

A consistent vocabulary improves:

- readability
- maintainability
- onboarding
- communication
- documentation
- API design

Developers should avoid inventing new terminology when an existing architectural term already describes the concept.

---

# Purpose

This document establishes the official language of the Cublocks architecture.

Every subsystem, interface, service, API, document, and implementation should follow these definitions.

---

# Platform

The root object that owns the runtime.

Responsibilities include:

- lifecycle
- startup
- shutdown
- infrastructure
- coordination

There is exactly one Platform instance per application instance.

---

# Runtime

The execution environment created by the Platform.

The Runtime coordinates platform infrastructure and Runtime Participants.

The Runtime does not implement platform features.

---

# Runtime Participant

A subsystem that participates in the Platform Lifecycle.

Examples:

- Workbench
- Plugin Host
- Language Registry
- Device Registry
- Workspace Service

Every Runtime Participant follows the standard lifecycle.

---

# Service

A Service provides a platform capability.

Services expose functionality through stable interfaces.

Examples:

- Workspace Service
- Kernel Service
- Device Service
- Editor Service

Services should not contain presentation logic.

---

# Provider

A Provider supplies implementations.

Examples include:

- Language Provider
- Kernel Provider
- Device Provider
- Toolchain Provider
- Theme Provider

Providers make the platform extensible.

---

# Registry

A Registry stores, discovers, and retrieves objects.

Examples include:

- Service Registry
- Command Registry
- Language Registry
- Device Registry

Registries own collections.

They do not implement business logic.

---

# Host

A Host loads and coordinates external components.

Examples:

- Plugin Host
- Extension Host

Hosts manage execution environments for independently developed modules.

---

# Context

A Context provides shared runtime infrastructure.

Examples include:

- Platform Context
- Editor Context
- Execution Context

Contexts provide access to shared capabilities without exposing implementation details.

---

# Contribution

A Contribution is functionality supplied by an extension.

Examples include:

- Commands
- Views
- Menus
- Editors
- Languages
- Themes

The platform discovers and registers contributions during extension activation.

---

# Command

A Command represents an executable action.

Examples:

- Open Project
- Run File
- Flash Device
- Save Workspace

Commands describe **intent**.

---

# Event

An Event describes something that has already happened.

Examples:

- ProjectOpened
- DeviceConnected
- KernelStarted

Events describe **facts**, not requests.

---

# Workspace

A Workspace represents the user's active development environment.

A Workspace may contain one or more Projects.

---

# Project

A Project is a self-contained development unit.

Projects contain:

- source code
- assets
- configuration
- metadata

Projects belong to a Workspace.

---

# Document

A Document represents editable content.

Examples:

- Python source
- Markdown
- Scratch project
- Notebook

Documents are edited by Editors.

---

# Editor

An Editor provides an interface for modifying a Document.

Editors do not own Documents.

---

# View

A View presents information.

Examples:

- Explorer
- Outline
- Problems
- Devices

Views present data but do not own it.

---

# Panel

A Panel provides supporting functionality.

Examples:

- Terminal
- Output
- Debug Console

Panels complement the primary editing experience.

---

# Capability

A Capability is a feature provided by the platform.

Examples:

- Code Execution
- Flashing
- AI Assistance
- Debugging

Capabilities are typically implemented by Services and Providers.

---

# Environment

An Environment represents the host platform.

Examples:

- Electron
- Browser
- Headless Runtime

Environment-specific functionality should remain isolated from the Core Runtime.

---

# Naming Principles

Architectural terminology should remain consistent.

Examples:

✓ Service

✓ Provider

✓ Registry

✓ Host

✓ Context

Avoid introducing alternative names for the same architectural concept.

---

# Reserved Terms

The following terms have defined meanings within Cublocks.

- Platform
- Runtime
- Service
- Provider
- Registry
- Host
- Context
- Command
- Event
- Contribution
- Workspace
- Project
- Document
- Editor
- View
- Panel

These terms should not be repurposed for unrelated concepts.

---

# Discouraged Terminology

The following names should be avoided unless they accurately describe the object's responsibility.

- Helper
- Utility
- Manager
- Controller
- Misc
- Common

These names are often too generic to communicate intent.

Prefer precise architectural terminology.

---

# Summary

The Architecture Vocabulary establishes a shared language for the Cublocks Platform.

Using consistent terminology improves communication, reduces ambiguity, and ensures that the architecture remains understandable as the platform evolves.
