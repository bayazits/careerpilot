import "server-only";

import { getLogger } from "@logtape/logtape";

export function getAppLogger(component: string) {
  return getLogger(["careerpilot", component]);
}

export function toError(error: unknown) {
  return error instanceof Error ? error : new Error(String(error));
}