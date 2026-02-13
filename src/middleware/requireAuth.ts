import type { Request, Response, NextFunction } from "express"
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(
    process.env.SUPABASE_URL ?? "",
    process.env.SUPABASE_SERVICE_ROLE_KEY ?? ""
);

export const requireAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Look for the token in cookies first (preferred), 
    // then check the Authorization header
    const accessToken = (req.cookies?.["sb-access-token"] as string) 
      || (req.headers.authorization?.split(" ")[1] ?? "")
    if (!accessToken) {
      return res.status(401).json({ message: "No token found" })
    }
    // Asks supabase if the token is legit
    const user = await supabase.auth.getUser(accessToken);

    // Stamp the request with user info so controllers know who's asking
    (req as any).user = user
    next() // If all is good then go ahead
  } catch (err) {
    return res.status(401).json({ message: "invalid token" })
  }
}

export const refreshToken = async (req: Request, res: Response) => {
  const refreshToken = req.cookies?.["sb-refresh-token"]
  if (!refreshToken) {
    return res.status(401).json({ 
      message: "No refresh token found - please log in again" 
    })
  }
  try {
    const { data, error } = await supabase.auth.refreshSession({ 
      refresh_token: refreshToken 
    })
    if (error || !data.session) {
      return res.status(401).json({ 
        message: "Refresh token expired - please log in again" 
      })
    }
    // Set new tokens
    res.cookie("sb-access-token", data.session.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 1000
    })
    res.cookie("sb-refresh-token", data.session.refresh_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000
    })
    return res.json({ 
      message: "Tokens refreshed successfully",
      user: data.session.user 
    })
  } catch (error) {
    return res.status(401).json({ 
      message: "Something went wrong during refresh" 
    })
  }
}

export const signInWithEmail = async (email: string, password: string, res: Response) => {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ 
      email, 
      password 
    })
    if (error) {
      // Supabase gives us helpful error messages
      throw new Error(error.message)
    }
    const { session } = data
    if (!session) {
      throw new Error("Something weird happened - no session returned")
    }
    // Here's the magic: store tokens in secure cookies
    res.cookie("sb-access-token", session.access_token, {
      httpOnly: true, // JavaScript can't touch this
      secure: process.env.NODE_ENV === "production", // HTTPS only in production
      sameSite: "strict", // Extra protection against CSRF
      maxAge: 60 * 60 * 1000 // 1 hour (matches token expiry)
    })
    res.cookie("sb-refresh-token", session.refresh_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    })
    return { 
      user: session.user,
      access_token: session.access_token,
      refresh_token: session.refresh_token
    }
  } catch (error: any) {
    throw new Error(`Login failed: ${error.message}`)
  }
}

// Clear the cookies and boom - user is logged out
export const signOut = async (res: Response) => {
    res.clearCookie("sb-access-token")
    res.clearCookie("sb-refresh-token")
    return { message: "See you later!" }
}

export const retriveInfos = async (req: Request) => {
    try {
        const user = (req as any).user?.data?.user;

        if (!user) {
            throw new Error("Utente non autenticato o dati mancanti");
        }

        const { data, error } = await supabase
          .from('profiles')
          .select('username')
          .eq('user_id', user.id)
          .single()

        if (error) {
          throw new Error(`Errore database: ${error.message}`);
        }
        
        return { 
            data
        };
    

    } catch (error: any) {
        throw new Error(`Retrive data failed: ${error.message}`);
    }


}