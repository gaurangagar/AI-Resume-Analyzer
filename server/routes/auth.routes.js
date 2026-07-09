const { Router }=require("express");
const { registerUser, loginUser, logoutUser, getUser } = require("../controllers/auth.controller");
const authUser=require("../middleware/midleware")

const authRouter = Router();

authRouter.post("/register",registerUser);
authRouter.post("/login",loginUser);
authRouter.get("/logout",authUser,logoutUser);
authRouter.get("/user",authUser,getUser);

module.exports=authRouter;