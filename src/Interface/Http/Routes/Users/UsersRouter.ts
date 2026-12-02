import express  from "express";
import { listUsers } from "./ListUsersRoute.ts";
import { userId } from "./UserRoute.ts";

const router = express.Router();

router.post('/users', listUsers)
router.get('/users/:id', userId)

export {router as UserRouter}

