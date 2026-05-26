import { Router } from "express";

import { authMiddleware } from "../middlewares/authMiddleware";

import { AuthController } from "../controllers/authController";
import { CompanyController } from "../controllers/companyController";
import { MeController } from "../controllers/meController";
import { ServiceOrderController } from "../controllers/serviceOrderController";
import { UserController } from "../controllers/userController";
import { VehicleController } from "../controllers/vehicleController";

const router = Router();

const authController = new AuthController();
const companyController = new CompanyController();
const meController = new MeController();
const serviceOrderController = new ServiceOrderController();
const userController = new UserController();
const vehicleController = new VehicleController();

router.post("/login", authController.login);

router.post("/companies", companyController.create);

router.get("/me", authMiddleware, meController.show);

router.post("/users", authMiddleware, userController.create);
router.get("/users", authMiddleware, userController.list);
router.delete("/users/:id", authMiddleware, userController.delete);

router.post("/employees", authMiddleware, userController.create);
router.get("/employees", authMiddleware, userController.list);
router.delete("/employees/:id", authMiddleware, userController.delete);

router.post("/vehicles", authMiddleware, vehicleController.create);
router.get("/vehicles", authMiddleware, vehicleController.list);

router.post("/service-orders", authMiddleware, serviceOrderController.create);
router.get("/service-orders", authMiddleware, serviceOrderController.list);
router.get(
  "/service-orders/vehicle/:plate",
  authMiddleware,
  serviceOrderController.findByPlate
);
router.put("/service-orders/:id", authMiddleware, serviceOrderController.update);
router.delete("/service-orders/:id", authMiddleware, serviceOrderController.delete);

export { router };