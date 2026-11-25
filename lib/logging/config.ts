import "server-only";

import {
  configure,
  fromAsyncSink,
  getConsoleSink,
  type LogRecord,
  type Sink,
} from "@logtape/logtape";

function renderMessage(record: LogRecord) {
  return record.message
    .map((part) => (typeof part === "string" ? part : String(part)))
    .join("");
}

function jsonReplacer(_key: string, value: unknown) {
  if (value instanceof Error) {
    return {
      name: value.name,
      message: value.message,
      stack: value.stack,
      cause: value.cause,
    };
  }

  return value;
}

function getBetterStackSink(sourceToken: string, ingestingHost: string) {
  const endpoint = ingestingHost.startsWith("http")
    ? ingestingHost
    : `https://${ingestingHost}`;

  return fromAsyncSink(
    async (record) => {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${sourceToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          {
            ...record.properties,
            dt: new Date(record.timestamp).toISOString(),
            message: renderMessage(record),
            level: record.level,
            category: record.category.join("."),
            service: "careerpilot",
            environment: process.env.VERCEL_ENV ?? process.env.NODE_ENV,
          },
          jsonReplacer
        ),
      });

      if (!response.ok) {
        throw new Error(`Better Stack rejected a log with status ${response.status}.`);
      }
    },
    {
      maxQueueSize: 1_000,
      overflow: "drop-oldest",
    }
  );
}

export async function configureLogging() {
  const sourceToken = process.env.BETTER_STACK_SOURCE_TOKEN;
  const ingestingHost = process.env.BETTER_STACK_INGESTING_HOST;
  const sinks: Record<string, Sink> = {
    console: getConsoleSink(),
  };
  const appSinks = ["console"];

  if (sourceToken && ingestingHost) {
    sinks.betterStack = getBetterStackSink(sourceToken, ingestingHost);
    appSinks.push("betterStack");
  }

  await configure({
    sinks,
    loggers: [
      {
        category: ["careerpilot"],
        lowestLevel: process.env.NODE_ENV === "development" ? "debug" : "info",
        sinks: appSinks,
      },
      {
        category: ["logtape", "meta"],
        lowestLevel: "warning",
        sinks: ["console"],
      },
    ],
  });
}