import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import agentRouter from "./agent.js";
import authRouter from "./auth.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/agent", agentRouter);

export default router;
