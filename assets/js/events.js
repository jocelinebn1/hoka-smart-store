import { readKey, writeKey } from "./store.js";

const MAX_EVENTS = 500;

export function trackEvent(name, payload = {}) {
  const list = readKey("events", []);
  const entry = {
    name,
    payload,
    ts: new Date().toISOString()
  };
  list.push(entry);
  if (list.length > MAX_EVENTS) {
    list.splice(0, list.length - MAX_EVENTS);
  }
  writeKey("events", list);
  return entry;
}

export function getEvents() {
  return readKey("events", []);
}

export function clearEvents() {
  writeKey("events", []);
}
