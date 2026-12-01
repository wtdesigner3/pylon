import dns from "node:dns";
import { Resolver } from "node:dns/promises";
import mongoose from "mongoose";

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

/**
 * Optional DNS resolver helper for local Windows environments whose ISP router
 * blocks Node c-ares `_mongodb._tcp` SRV lookups. Leave `MONGO_DNS_SERVERS` unset in production.
 */
export function applyOptionalDnsOverride() {
  if (global.__pylonDnsApplied) return;
  const raw = process.env.MONGO_DNS_SERVERS;
  if (!raw) {
    global.__pylonDnsApplied = true;
    return;
  }
  const servers = raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (servers.length > 0) {
    dns.setServers(servers);
  }
  global.__pylonDnsApplied = true;
}

/**
 * When `MONGO_DNS_SERVERS` is set and `MONGO_URI` uses `mongodb+srv://`, resolve
 * SRV + TXT records via an isolated `Resolver` instance and build a standard `mongodb://`
 * URI once so Next.js SSR workers never collide on global c-ares `dns.setServers`.
 */
export async function resolveMongoUri(rawUri) {
  const dnsRaw = process.env.MONGO_DNS_SERVERS;
  if (!dnsRaw || !rawUri?.startsWith("mongodb+srv://")) {
    return rawUri;
  }
  if (global.__pylonResolvedMongoUri) {
    return global.__pylonResolvedMongoUri;
  }

  const servers = dnsRaw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (servers.length === 0) return rawUri;

  const parsed = new URL(rawUri.replace(/^mongodb\+srv:\/\//, "https://"));
  const resolver = new Resolver();
  resolver.setServers(servers);

  const [srvRecords, txtRecords] = await Promise.all([
    resolver.resolveSrv(`_mongodb._tcp.${parsed.hostname}`),
    resolver.resolveTxt(parsed.hostname).catch(() => []),
  ]);

  if (!srvRecords || srvRecords.length === 0) {
    throw new Error(`No MongoDB SRV records found for ${parsed.hostname}`);
  }

  const hosts = srvRecords
    .map((rec) => `${rec.name}:${rec.port || 27017}`)
    .join(",");

  const params = new URLSearchParams();
  for (const chunk of txtRecords) {
    const joined = Array.isArray(chunk) ? chunk.join("") : String(chunk || "");
    const txtParams = new URLSearchParams(joined);
    for (const [k, v] of txtParams.entries()) {
      params.set(k, v);
    }
  }
  for (const [k, v] of parsed.searchParams.entries()) {
    params.set(k, v);
  }
  if (!params.has("tls") && !params.has("ssl")) {
    params.set("tls", "true");
  }

  const auth = parsed.username
    ? parsed.password
      ? `${parsed.username}:${parsed.password}@`
      : `${parsed.username}@`
    : "";
  const dbPath = parsed.pathname && parsed.pathname !== "/" ? parsed.pathname : "/";
  const qs = params.toString();
  const standardUri = `mongodb://${auth}${hosts}${dbPath}${qs ? `?${qs}` : ""}`;

  global.__pylonResolvedMongoUri = standardUri;
  return standardUri;
}

/**
 * Connect to MongoDB using process.env.MONGO_URI with connection reuse across HMR & serverless invocations.
 */
export async function connectDB() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error("MONGO_URI environment variable is not configured. Please set it in .env.local.");
  }

  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = resolveMongoUri(mongoUri).then((finalUri) =>
      mongoose.connect(finalUri, {
        bufferCommands: false,
      })
    );
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    throw err;
  }

  return cached.conn;
}
