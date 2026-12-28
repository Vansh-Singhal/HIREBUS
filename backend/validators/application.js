import { z } from "zod";
import { STATUSES } from "../models/application.js";

export const statusSchema = z.object({
    status: z.string({ error: "Status is missing" })
        .toLowerCase()
        .pipe(z.enum(STATUSES, { error: `Status must be one of: ${STATUSES.join(", ")}` }))
});
