# @xdk/core

The foundational package for the XDK ecosystem. It contains shared types, core interfaces, and global error abstractions.

## Usage

This package is intended for internal XDK modules and advanced extension authoring.

### Error Handling

All XDK modules throw errors extending `AbstractPlatformError`. This guarantees a deterministic and highly typed catch block in host applications.
