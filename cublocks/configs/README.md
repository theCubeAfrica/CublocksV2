# Cublocks Engineering Configuration

The `configs` directory contains all shared engineering configuration used across the Cublocks Platform.

## Philosophy

Configuration is centralized to ensure consistency across all packages and applications.

Packages should inherit from these configurations instead of duplicating settings.

## Structure

configs/
├── biome/
├── turbo/
├── typescript/
└── vitest/

## Rules

- Configuration is maintained in one place.
- Packages extend configuration instead of copying it.
- Repository-wide changes should only require updating one file.
