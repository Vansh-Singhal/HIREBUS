import express from "express";
import { applyJob, getApplicants, getAppliedJobs, markViewed, updateStatus } from "../controllers/application.js";
import isLoggedIn, { requireRole } from "../middlewares/isLoggedIn.js";
import { checkId, validateBody } from "../middlewares/validate.js";
import { statusSchema } from "../validators/application.js";

const applicationRouter = express.Router();
const student = [isLoggedIn, requireRole("student")];
const recruiter = [isLoggedIn, requireRole("recruiter")];

applicationRouter.param("id", checkId);

applicationRouter.post("/apply/:id", student, applyJob);
applicationRouter.get("/get", student, getAppliedJobs);
applicationRouter.get("/applicants/get/:id", recruiter, getApplicants);
applicationRouter.put("/updatestatus/:id", recruiter, validateBody(statusSchema), updateStatus);
applicationRouter.put("/viewed/:id", recruiter, markViewed);

export default applicationRouter;
