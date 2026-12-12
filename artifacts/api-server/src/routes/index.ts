import { Router, type IRouter } from "express";
import healthRouter from "./health";
import gameRouter from "./game";
import analyticsRouter from "./analytics";

const router: IRouter = Router();

router.use(healthRouter);
router.use(gameRouter);
router.use(analyticsRouter);

export default router;
