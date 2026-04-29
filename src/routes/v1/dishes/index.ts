require("dotenv").config();
import express, { Request, Response } from "express/index.js";
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(
    process.env.SUPABASE_URL ?? "",
    process.env.SUPABASE_SERVICE_ROLE_KEY ?? ""
);


const router = express.Router()

module.exports = router

//return 5 random dished ( function in supabase )
router.get("/getRndDish", async (req, res) =>{
    try {
        let table = 'plates'
        const { data } = await supabase.rpc('get_random_dishes')
        console.log(data)
        return res.status(200).json(data)
    } catch (error) {
        console.error(error)
    }
})

//?id=numberId to select item BY ID
router.get("/getDishById", async (req, res) =>{
    try {
        let table = 'plates'
        const { id } = await req.query
        const { data } = await supabase
        .from(table)
        .select("*")
        .eq('id', id)
        .single()

        console.log(data)
        return res.status(200).json(data)
    } catch (error) {
        console.error(error)
    }
})

router.get("/getDishByName", async (req, res) =>{
    try {
        let table = 'plates'
        const { name } = await req.query
        const { data } = await supabase
        .from(table)
        .select("*")
        .eq('id', name)
        .single()

        console.log(data)
        return res.status(200).json(data)
    } catch (error) {
        console.error(error)
    }
})

export default router;