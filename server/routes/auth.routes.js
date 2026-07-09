const Router=require("express");
const { registerUser, loginUser, logoutUser, getUser } = require("../controllers/auth.controller");
const middleware=require("../middleware/midleware")

const authRouter = Router();

authRouter.post("/register",registerUser);
authRouter.post("/login",loginUser);
authRouter.get("/logout",middleware.authUser,logoutUser);
authRouter.get("/user",middleware.authUser,getUser);

module.exports=authRouter;