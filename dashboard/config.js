"use strict";

const path = require("node:path");
const dotenv = require("dotenv");

dotenv.config({ path: path.join(__dirname, ".env") });
dotenv.config({ path: path.resolve(__dirname, "..", ".env") });

const requiredProductionSettings = [
  "PUBLIC_SITE_URL",
  "TRUST_PROXY_HOPS",
  "NEWSLETTER_DB_PATH",
  "INSIGHTS_CONTENT_PATH",
  "NEWSLETTER_ADMIN_USER",
  "NEWSLETTER_ADMIN_PASSWORD",
  "SMTP_HOST",
  "SMTP_USER",
  "SMTP_PASSWORD",
  "SMTP_FROM",
  "CONTACT_TO",
];

function validatePublicSiteUrl(environment) {
  let url;
  try {
    url = new URL(environment.PUBLIC_SITE_URL);
  } catch {
    throw new Error("PUBLIC_SITE_URL must be a valid HTTPS origin in production.");
  }
  if (url.protocol !== "https:" || url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
    throw new Error("PUBLIC_SITE_URL must be a canonical HTTPS origin in production.");
  }
}

function validateProductionConfiguration(environment, siteRoot) {
  if (environment.NODE_ENV !== "production") return;

  const missing = requiredProductionSettings.filter((name) => !environment[name]);
  if (missing.length > 0) {
    throw new Error(`Production configuration is incomplete. Missing: ${missing.join(", ")}.`);
  }

  validatePublicSiteUrl(environment);

  const proxyHops = Number(environment.TRUST_PROXY_HOPS);
  if (!Number.isSafeInteger(proxyHops) || proxyHops < 1) {
    throw new Error("TRUST_PROXY_HOPS must be at least 1 behind the required HTTPS proxy.");
  }
  if (
    environment.NEWSLETTER_ADMIN_USER === "admin" ||
    environment.NEWSLETTER_ADMIN_PASSWORD.length < 16 ||
    environment.NEWSLETTER_ADMIN_PASSWORD.startsWith("replace-")
  ) {
    throw new Error("Newsletter admin credentials do not meet production requirements.");
  }

  for (const databasePath of [environment.NEWSLETTER_DB_PATH, environment.INSIGHTS_CONTENT_PATH]) {
    const resolved = path.resolve(databasePath);
    if (resolved === siteRoot || resolved.startsWith(`${siteRoot}${path.sep}`)) {
      throw new Error("Production database paths must be outside the website directory.");
    }
  }
}

function getListenerConfiguration(environment) {
  const port = Number(environment.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be a valid port number.");
  }
  return { host: environment.HOST || "127.0.0.1", port };
}

module.exports = { getListenerConfiguration, validateProductionConfiguration };
