import { Router, type IRouter } from "express";
import healthRouter from "./health";
import formsRouter from "./forms";
import settingsRouter from "./settings";

const router: IRouter = Router();

router.use(healthRouter);
router.use(formsRouter);
router.use(settingsRouter);

export default router;
