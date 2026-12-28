import express from "express";
import { deleteJob, getAllJobs, getJobById, getJobsByAdmin, postJob, updateJob } from "../controllers/job.js";
import isLoggedIn, { optionalLogin, requireRole } from "../middlewares/isLoggedIn.js";
import { checkId, validateBody, validateQuery } from "../middlewares/validate.js";
import { createJobSchema, jobFiltersSchema, updateJobSchema } from "../validators/job.js";

const jobRouter = express.Router();
const recruiter = [isLoggedIn, requireRole("recruiter")];

jobRouter.param("id", checkId);

jobRouter.post("/post", recruiter, validateBody(createJobSchema), postJob);
jobRouter.get("/get", optionalLogin, validateQuery(jobFiltersSchema), getAllJobs);
jobRouter.get("/get/:id", optionalLogin, getJobById);
jobRouter.get("/admin/get", recruiter, getJobsByAdmin);
jobRouter.put("/admin/update/:id", recruiter, validateBody(updateJobSchema), updateJob);
jobRouter.delete("/admin/delete/:id", recruiter, deleteJob);

export default jobRouter;
