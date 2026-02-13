require("dotenv").config();
import express, { Request, Response } from "express/index.js";
import { refreshToken } from "../../../middleware/requireAuth";



const router = express.Router()

module.exports = router

router.get("/test", (req, res) => {
    res.json({ message: "Hello from /token" })
})

router.post("/refresh", refreshToken);

export default router