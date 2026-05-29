import { Router, type IRouter } from "express";
import healthRouter from "./health";
import formsRouter from "./forms";
import settingsRouter from "./settings";
import authRouter from "./auth";

const router: IRouter = Router();

router.use(authRouter);
router.use(healthRouter);
router.use(formsRouter);
router.use(settingsRouter);

export default router;
