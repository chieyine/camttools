#!/usr/bin/env -S node --experimental-strip-types
import { runCli } from "./index.ts";

const result = await runCli(process.argv.slice(2));
process.stdout.write(result.stdout);
process.stderr.write(result.stderr);
process.exitCode = result.exitCode;
