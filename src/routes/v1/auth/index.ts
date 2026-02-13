require("dotenv").config();
import express, { Request, Response } from "express/index.js";
import { createClient } from "@supabase/supabase-js"
import { requireAuth, retriveInfos, signInWithEmail, signOut } from "../../../middleware/requireAuth";


const router = express.Router()

module.exports = router

// Everyone should see this 
router.get("/test", (req, res) => {
    res.json({ message: "Hello from /auth" })
})


// Only logged-in users can see this
router.get("/secret-stuff", requireAuth, (req, res) => {
  res.json({ 
    message: `Welcome ${(req as any).user.email}!`,
    secretData: "The password to the WiFi is 'password123'"
  })
})

// login using email and password
router.post("/login", async (req: any, res: any) => {
    try {
        const { email, password } = req.body;
        const result = await signInWithEmail(email, password, res);

        return res.status(200).json({
            message: "Login effettuato con successo",
            user: result.user,
            data: {
                session: {
                    access_token: result.access_token,
                    refresh_token: result.refresh_token
                }
            }
        });

    } catch (error: any) {
        return res.status(401).json({ error: error.message });
    }
})

// basic logout
router.post("/logout", async (req: any, res: any) => {
    const result = await signOut(res);

    return res.status(200).json({
        message: result.message
    })
})


// retrive user username
router.get("/me", requireAuth, async (req: any, res: any) => {
    try {
        const info = await retriveInfos(req);
        
        return res.status(200).json(info);
    } catch (error: any) {
        return res.status(400).json({ error: error.message });
    }
})

export default router