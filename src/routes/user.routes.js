import {Router} from "express";


import { registerUser, logoutuser } from "../controllers/user.controllers.js";
import {upload} from "../middlewares/multer.middlewares.js"
import { verifyJWT } from "../middlewares/auth.middleware.js";







const router = Router()

// /api/v1/healthcheck/test

router.route("/register").post(
    upload.fields([
        {
            name: "avatar",
            maxCount: 1
        },{
            name: "CoverImage",
            maxCount: 1
        }
    ]),
    registerUser)

// secure routes

router.route("/logout").post(verifyJWT, logoutuser)

export default router