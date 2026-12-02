import express  from "express";
import { listUsers } from "./users.controller.ts";

const router = express.Router();

router.get('/users', listUsers)

export {router as UserRouter}

