import { extname } from "node:path";
import { ResourceType } from "./message-parser"

const CONTENT_TYPE_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/gif": "gif",
  "image/webp": "webp",
  "image/bmp": "bmp",
  "image/x-icon": "ico",
};

export function getHeader(headers: any, name: string): string {
  const value = typeof headers?.get === 'function' ? headers.get(name) : (headers?.[name] ?? headers?.[name.toLowerCase()])

  return Array.isArray(value) ? value[0] : value
}

export function resourceExtension(type: ResourceType, contentType: string, fileName?: string) {
  const original = fileName ? extname(fileName).slice(1).toLowerCase() : "";
  if (/^[a-z0-9]{1,10}$/.test(original)) return original;

  const mime = contentType.split(";", 1)[0].trim().toLowerCase();
  return CONTENT_TYPE_EXTENSIONS[mime] ?? (type === "image" ? "img" : "bin");
}