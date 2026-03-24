# Admin UI Tracker

Updated: 2026-03-15

This file is the source of truth for current admin UI status.

As of this update:

- there is no active cleanup batch
- there is no explicitly tracked product backlog item remaining in this repo
- future work should only be opened when a new product requirement or a concrete inconsistency is identified

## Status Legend

- `[done]` completed and verified in the admin repo
- `[doing]` currently being implemented
- `[next]` queued for the next focused batch
- `[later]` valid follow-up, but not the next priority

## Current State

- `[done]` Shared admin surface primitives are in place:
  - `Panel`
  - `MetricCard`
  - `DataTable`
  - `CellStack`
- `[done]` Shared detail primitives are in place:
  - `DetailHeader`
  - `MetricStrip`
  - `TimelineList`
  - `FormPanel`
  - `InfoCallout`
  - `DefinitionList`
  - `JsonBlock`
- `[done]` Main index and detail routes are aligned to the shared surface system
- `[done]` Sidebar scroll uses native scrolling instead of Radix `ScrollArea`
- `[done]` Main content skip link is live

## Completed Work

- `[done]` System surface normalization
  - repeated metrics moved to `MetricStrip`
  - alert and provider sync feeds moved to `TimelineList`
  - inline alert update form normalized
- `[done]` Errors surface normalization
  - filters moved into shared `FormPanel`
  - semantics and copy tightened without changing filtering behavior
- `[done]` Catalog models surface normalization
  - summary metrics aligned with `MetricStrip`
  - validation issues moved to `TimelineList`
  - publish action moved into `FormPanel`
- `[done]` Catalog releases improvements
  - recent publish events moved into `TimelineList`
  - release compare UI added on history and detail surfaces
- `[done]` Catalog providers operations UI
  - manual provider sync actions added
  - sync operations timeline added
  - admin API support exposed for sync trigger and sync run listing
- `[done]` Request and run cross-link refinements
  - `error_fingerprint_id` exposed through request/run contracts
  - request/run index and detail surfaces now link directly to error clusters
- `[done]` Spacing, density, and final consistency pass completed across admin surfaces
- `[done]` User-facing docs refreshed and legacy takeover notes removed

## Future Watch

- `[later]` Watch for route-specific polish issues during future product work

## Out of Scope

- `growth/lifecycle` remains explicitly deprioritized
