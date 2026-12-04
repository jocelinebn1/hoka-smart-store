import { readKey, writeKey } from "./store.js";

export function getInventory() {
  return readKey("inventory", {});
}

export function getStoreStock(productId, storeId, size) {
  const inv = getInventory();
  return Number(inv?.[productId]?.[storeId]?.[String(size)] ?? 0);
}

export function getTotalStockForSize(productId, size) {
  const inv = getInventory();
  const byStore = inv?.[productId] || {};
  return Object.values(byStore).reduce((sum, szMap) => sum + Number(szMap?.[String(size)] ?? 0), 0);
}

export function adjustStoreStock(productId, storeId, size, delta) {
  const inv = getInventory();
  if (!inv[productId]) inv[productId] = {};
  if (!inv[productId][storeId]) inv[productId][storeId] = {};
  const key = String(size);
  const current = Number(inv[productId][storeId][key] ?? 0);
  const next = current + delta;
  if (next < 0) return { ok: false, qty: current };
  inv[productId][storeId][key] = next;
  writeKey("inventory", inv);
  return { ok: true, qty: next };
}

export function setStoreStock(productId, storeId, size, qty) {
  const inv = getInventory();
  if (!inv[productId]) inv[productId] = {};
  if (!inv[productId][storeId]) inv[productId][storeId] = {};
  inv[productId][storeId][String(size)] = Math.max(0, Math.floor(Number(qty) || 0));
  writeKey("inventory", inv);
}
