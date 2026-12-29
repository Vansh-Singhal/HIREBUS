import express from "express";
import {
    addPortfolioItem, deletePhoto, deletePortfolioItem, deleteResume, getMe, getResume, getSavedJobs, loginUser,
    logoutUser, registerUser, reorderPortfolio, saveJob, unsaveJob, updatePortfolioItem, updateProfile
} from "../controllers/user.js";
import isLoggedIn, { optionalLogin, requireRole } from "../middlewares/isLoggedIn.js";
import { acceptUploads } from "../middlewares/multer.js";
import { loginLimiter, signInLimiter, signUpLimiter, uploadLimiter } from "../middlewares/rateLimit.js";
import { checkId, validateBody } from "../middlewares/validate.js";
import { loginSchema, orderSchema, portfolioItemSchema, profileSchema, registerSchema } from "../validators/user.js";

const userRouter = express.Router();
const student = [isLoggedIn, requireRole("student")];

userRouter.param("id", checkId);
userRouter.param("itemId", checkId);

userRouter.post("/register", signUpLimiter, acceptUploads({ file: ["image"] }), validateBody(registerSchema), registerUser);
userRouter.post("/login", signInLimiter, validateBody(loginSchema), loginLimiter, loginUser);
userRouter.post("/logout", logoutUser);

userRouter.get("/me", optionalLogin, getMe);
userRouter.put(
    "/profile/update",
    isLoggedIn,
    uploadLimiter,
    acceptUploads({ profilepic: ["image"], resume: ["pdf"] }),
    validateBody(profileSchema),
    updateProfile
);
userRouter.delete("/profile/photo", isLoggedIn, deletePhoto);
userRouter.delete("/profile/resume", student, deleteResume);

userRouter.post(
    "/portfolio",
    student,
    uploadLimiter,
    acceptUploads({ file: ["image", "video"] }),
    validateBody(portfolioItemSchema),
    addPortfolioItem
);
userRouter.put("/portfolio/order", student, validateBody(orderSchema), reorderPortfolio);
userRouter.put("/portfolio/:itemId", student, validateBody(portfolioItemSchema), updatePortfolioItem);
userRouter.delete("/portfolio/:itemId", student, deletePortfolioItem);

userRouter.get("/saved", student, getSavedJobs);
userRouter.post("/saved/:id", student, saveJob);
userRouter.delete("/saved/:id", student, unsaveJob);

userRouter.get("/:id/resume", isLoggedIn, getResume);

export default userRouter;
