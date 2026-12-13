"use client";

import { createContext } from "react";

/**
 * Lets a parent (the Home hero slider) drive <AmbientVideo> instances it contains:
 * a video with `slot` only loads once its slot is active or about to be (`preload`),
 * only plays while its slot is active and playback isn't paused, and leaves the
 * pause control to the parent.
 */
export type Playback = { active: number; preload: number | null; paused: boolean };
export const PlaybackContext = createContext<Playback | null>(null);
