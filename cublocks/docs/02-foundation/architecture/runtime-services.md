# Runtime Services Architecture

## Status

Accepted

## Purpose

Cublocks capabilities are integrated into the platform runtime as
runtime-owned services.

The runtime coordinates services but does not implement their
capabilities directly.

## Ownership

Each PlatformRuntime instance owns its own service instances.

A service must not rely on global mutable state.

## Service Dependencies

Services may depend on other services.

Dependencies must be explicit and must not be resolved through
global runtime access.

Example:

ExecutionService
↓
DeviceService

## Lifecycle

The RuntimeKernel controls service lifecycle.

The service graph is constructed while the runtime is in the Created
state.

When runtime initialization begins, the service graph becomes locked.

The runtime must not become Running until required services have
successfully initialized.

## Initialization Failure

If a service fails during initialization:

1. Runtime initialization fails.
2. Services that successfully initialized are cleaned up.
3. The runtime must not enter the Running state.

## Registration

Services may be registered during runtime construction.

Services cannot be registered or replaced after initialization begins.

## Plugins

Plugins will eventually receive a controlled registration mechanism.

Plugins must not directly mutate the live service registry.

## Design Principle

The PlatformRuntime coordinates capabilities.

It does not become a container for individual capabilities.

Future capabilities such as Workspace, Devices, Execution, Extensions,
Projects, and AI should be implemented as separate services.
