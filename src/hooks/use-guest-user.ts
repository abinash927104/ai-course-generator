"use client";

const STORAGE_KEY = "ttc_guest_user_id";

export function getStoredUserId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(STORAGE_KEY);
}

export function setStoredUserId(id: string) {
  localStorage.setItem(STORAGE_KEY, id);
}
