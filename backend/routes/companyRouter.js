import express from "express";
import {
    addGalleryItem, deleteCompany, deleteGalleryItem, getAllCompanies, getCompany, getCompanyById, registerCompany,
    reorderGallery, requireOwnCompany, updateCompany, updateGalleryItem
} from "../controllers/company.js";
import isLoggedIn, { optionalLogin, requireRole } from "../middlewares/isLoggedIn.js";
import { acceptUploads } from "../middlewares/multer.js";
import { uploadLimiter } from "../middlewares/rateLimit.js";
import { checkId, validateBody, validateQuery } from "../middlewares/validate.js";
import { captionSchema, companyFiltersSchema, createCompanySchema, updateCompanySchema } from "../validators/company.js";
import { orderSchema } from "../validators/user.js";

const companyRouter = express.Router();
const recruiter = [isLoggedIn, requireRole("recruiter")];
const acceptLogo = [uploadLimiter, acceptUploads({ logo: ["image"] })];

companyRouter.param("id", checkId);
companyRouter.param("itemId", checkId);

companyRouter.post("/register", recruiter, acceptLogo, validateBody(createCompanySchema), registerCompany);
companyRouter.get("/all", validateQuery(companyFiltersSchema), getAllCompanies);
companyRouter.get("/get", recruiter, getCompany);
companyRouter.get("/get/:id", optionalLogin, getCompanyById);
companyRouter.put("/update/:id", recruiter, requireOwnCompany, acceptLogo, validateBody(updateCompanySchema), updateCompany);
companyRouter.delete("/delete/:id", recruiter, deleteCompany);

companyRouter.post(
    "/:id/gallery",
    recruiter,
    requireOwnCompany,
    uploadLimiter,
    acceptUploads({ file: ["image", "video"] }),
    validateBody(captionSchema),
    addGalleryItem
);
companyRouter.put("/:id/gallery/order", recruiter, validateBody(orderSchema), reorderGallery);
companyRouter.put("/:id/gallery/:itemId", recruiter, validateBody(captionSchema), updateGalleryItem);
companyRouter.delete("/:id/gallery/:itemId", recruiter, deleteGalleryItem);

export default companyRouter;
