// The production build and the real API, on an in-memory MongoDB filled with the demo
// data and with uploads kept in a temporary folder. Nothing outside this machine is used.
import { cleanUp } from "../backend/tests/helpers/setup.js";

const { default: app } = await import("../backend/app.js");
const { default: connectdb, ensureIndexes } = await import("../backend/config/mongoose-connection.js");
const { seed } = await import("../backend/scripts/seed.js");

await connectdb();
await ensureIndexes();
await seed();
app.listen(process.env.PORT);

for (const signal of ["SIGINT", "SIGTERM"]) {
    process.on(signal, async () => {
        await cleanUp();
        process.exit();
    });
}
