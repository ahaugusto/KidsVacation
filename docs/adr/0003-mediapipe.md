# ADR-0003: MediaPipe Tasks Vision pinned to 1.2.3

**Status:** accepted · 2026-12-16

## Context
Pose and hand detection come from `@mediapipe/tasks-vision`. New versions have changed names and behavior before. The 1.x Python package no longer has `mp.solutions`.

## Decision
The version is pinned in a single constant (`shared/input/vision.js`, `MP_VERSION`). Models: `pose_landmarker_lite` and `hand_landmarker`. GPU first, CPU fallback.

## Consequences
- Upgrading = change one line and run the manual real-camera checklist.
- Recommended next step: self-host the package and models so the games do not depend on a CDN and can use Subresource Integrity.
