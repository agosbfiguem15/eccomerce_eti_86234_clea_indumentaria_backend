import { Router } from "express"
import { createUser, login, getUserById, getUsers, updateUser, deleteUser } from "../controllers/user.controller.js"
import { authenticate, isAdmin } from "../middleware/authentication.js"

const router = Router()

router.post("/users", createUser)
router.post("/users/login", login)
router.get("/users", authenticate, isAdmin, getUsers)
router.get("/users/:id", authenticate, getUserById)
router.put("/users/:id", authenticate, isAdmin, updateUser)
router.delete("/users/:id", authenticate, isAdmin, deleteUser)

export default router