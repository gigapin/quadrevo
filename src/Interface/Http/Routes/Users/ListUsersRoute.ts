import { type Request, type Response } from "express";

export const listUsers = (req: Request, res: Response) => {
    res.status(201).json({
        message: "Users"
    })
}


