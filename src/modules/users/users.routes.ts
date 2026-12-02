import express  from "express";
import { listUsers } from "./users.controller.ts";
import { userId } from "./users.detail.controller.ts";

const router = express.Router();

router.post('/users', listUsers)
router.get('/users/:id', userId)

export {router as UserRouter}

