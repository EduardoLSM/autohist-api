import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

export class VehicleController {
  async create(req: Request, res: Response) {
    try {
      const { plate, category, mileage } = req.body;

      const officeId = req.user.officeId;
      const cleanPlate = plate.toUpperCase().replace("-", "").trim();

      const alreadyExists = await prisma.vehicle.findFirst({
        where: {
          plate: cleanPlate,
          officeId,
        },
      });

      if (alreadyExists) {
        return res.json(alreadyExists);
      }

      const vehicle = await prisma.vehicle.create({
        data: {
          officeId,
          plate: cleanPlate,
          category,
          mileage: Number(mileage),
        },
      });

      return res.status(201).json(vehicle);
    } catch (error) {
      console.log(error);

      return res.status(500).json({
        error: "Erro ao criar veículo",
      });
    }
  }

  async list(req: Request, res: Response) {
    try {
      const officeId = req.user.officeId;

      const vehicles = await prisma.vehicle.findMany({
        where: {
          officeId,
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      return res.json(vehicles);
    } catch (error) {
      console.log(error);

      return res.status(500).json({
        error: "Erro ao listar veículos",
      });
    }
  }

  async findByPlate(req: Request, res: Response) {
    try {
      const { plate } = req.params;

      const officeId = req.user.officeId;
      const cleanPlate = plate.toUpperCase().replace("-", "").trim();

      const vehicle = await prisma.vehicle.findFirst({
        where: {
          plate: cleanPlate,
          officeId,
        },
      });

      if (!vehicle) {
        return res.status(404).json({
          error: "Veículo não encontrado",
        });
      }

      return res.json(vehicle);
    } catch (error) {
      console.log(error);

      return res.status(500).json({
        error: "Erro ao buscar veículo",
      });
    }
  }
}