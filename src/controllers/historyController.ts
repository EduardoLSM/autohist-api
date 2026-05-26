import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

export class HistoryController {
  async byPlate(req: Request, res: Response) {
    const { plate } = req.params;

    const vehicle = await prisma.vehicle.findFirst({
      where: {
        plate
      },
      include: {
        serviceOrders: {
          include: {
            user: true
          },
          orderBy: {
            createdAt: "desc"
          }
        }
      }
    });

    if (!vehicle) {
      return res.status(404).json({
        error: "Veículo não encontrado"
      });
    }

    return res.json(vehicle);
  }
}