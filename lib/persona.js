"use client";

import { useSyncExternalStore } from "react";

const KEY = "mz-persona";
const EVENT = "mz-persona-change";
const EMPTY = { name: "", tint: "violet" };
export const TINTS = ["violet", "bleu", "vert", "brique", "rose"];
export const NAME_MAX = 28;

let raw = null;
let cached = EMPTY;

function read() {
  let next = null;
  try {
    next = sessionStorage.getItem(KEY);
  } catch {
    return cached;
  }
  if (next === raw) return cached;
  raw = next;
  try {
    const value = JSON.parse(next);
    cached = {
      name: typeof value?.name === "string" ? value.name.slice(0, NAME_MAX) : "",
      tint: TINTS.includes(value?.tint) ? value.tint : EMPTY.tint,
    };
  } catch {
    cached = EMPTY;
  }
  return cached;
}

function subscribe(callback) {
  window.addEventListener(EVENT, callback);
  return () => window.removeEventListener(EVENT, callback);
}

export function setPersona(patch) {
  cached = { ...read(), ...patch };
  raw = JSON.stringify(cached);
  try {
    sessionStorage.setItem(KEY, raw);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

export function usePersona() {
  const value = useSyncExternalStore(subscribe, read, () => EMPTY);
  return { tint: value.tint, draft: value.name, name: value.name.trim() };
}

export function signMessage(message, name, lang) {
  if (!name) return message;
  return `${message}\n${lang === "he" ? "העסק שלי: " : "Mon entreprise : "}${name}`;
}
