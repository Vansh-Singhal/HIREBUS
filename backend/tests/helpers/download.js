// Runs once before the tests. The test files run in parallel, and would otherwise
// all try to download MongoDB at the same time the first time they run.
import { MongoBinary } from "mongodb-memory-server-core";

await MongoBinary.getPath();
