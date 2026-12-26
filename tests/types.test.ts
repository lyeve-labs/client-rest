import { describe, expectTypeOf, it } from "vitest";
import type {
  LogLevelSnapshot,
  PermissionRule,
  SetupStatus,
  upsertPermission,
} from "../src/index.js";

describe("SetupStatus", () => {
  it("declares the mode an engine in setup mode reports", () => {
    expectTypeOf<SetupStatus["mode"]>().toEqualTypeOf<"setup" | undefined>();
  });
});

describe("LogLevelSnapshot", () => {
  it("carries level names, as the engine sends them", () => {
    expectTypeOf<LogLevelSnapshot["default_level"]>().toEqualTypeOf<string>();
    expectTypeOf<LogLevelSnapshot["tenants"]>().toEqualTypeOf<
      Record<string, string>
    >();
    expectTypeOf<LogLevelSnapshot["plugins"]>().toEqualTypeOf<
      Record<string, string>
    >();
  });
});

describe("PermissionRule", () => {
  it("carries the row condition, on a rule read and on a save", () => {
    type Condition = Record<string, string[]> | null | undefined;
    expectTypeOf<PermissionRule["row_condition"]>().toEqualTypeOf<Condition>();
    expectTypeOf<
      Parameters<typeof upsertPermission>[0]["row_condition"]
    >().toEqualTypeOf<Condition>();
  });
});
