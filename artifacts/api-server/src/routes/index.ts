import { Router, type IRouter } from "express";
import healthRouter from "./health";
import paystackRouter from "./paystack";
import investmentsRouter from "./investments";

const router: IRouter = Router();

router.use(healthRouter);
router.use(paystackRouter);
router.use(investmentsRouter);

export default router;
