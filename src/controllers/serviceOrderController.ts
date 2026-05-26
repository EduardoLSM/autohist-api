import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

export class ServiceOrderController {
  async create(req: Request, res: Response) {
    try {
      const officeId = req.user.officeId;

      const { userId, vehicleId, serviceType, description, mileage, parts } =
        req.body;

      const order = await prisma.serviceOrder.create({
        data: {
          officeId,
          userId,
          vehicleId,
          serviceType,
          description,
          mileage,
          parts,
        },
        include: {
          vehicle: true,
          user: true,
        },
      });

      return res.status(201).json(order);
    } catch (error) {
      console.log(error);
      return res.status(500).json({ error: "Erro ao criar ordem" });
    }
  }

  async list(req: Request, res: Response) {
    try {
      const officeId = req.user.officeId;

      const orders = await prisma.serviceOrder.findMany({
        where: {
          officeId,
        },
        include: {
          vehicle: true,
          user: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      return res.json(orders);
    } catch (error) {
      console.log(error);
      return res.status(500).json({ error: "Erro ao listar ordens" });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const officeId = req.user.officeId;
      const { id } = req.params;
      const { serviceType, description, mileage, parts } = req.body;

      const existingOrder = await prisma.serviceOrder.findFirst({
        where: {
          id,
          officeId,
        },
      });

      if (!existingOrder) {
        return res.status(404).json({ error: "Ordem não encontrada" });
      }

      const diffDays =
        (Date.now() - new Date(existingOrder.createdAt).getTime()) /
        (1000 * 60 * 60 * 24);

      if (diffDays > 30) {
        return res.status(403).json({
          error: "Prazo de edição expirado.",
        });
      }

      const order = await prisma.serviceOrder.update({
        where: { id },
        data: {
          serviceType,
          description,
          mileage,
          parts,
        },
        include: {
          vehicle: true,
          user: true,
        },
      });

      return res.json(order);
    } catch (error) {
      console.log(error);
      return res.status(500).json({ error: "Erro ao atualizar ordem" });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const officeId = req.user.officeId;
      const { id } = req.params;

      const existingOrder = await prisma.serviceOrder.findFirst({
        where: {
          id,
          officeId,
        },
      });

      if (!existingOrder) {
        return res.status(404).json({ error: "Ordem não encontrada" });
      }

      const diffDays =
        (Date.now() - new Date(existingOrder.createdAt).getTime()) /
        (1000 * 60 * 60 * 24);

      if (diffDays > 30) {
        return res.status(403).json({
          error: "Prazo de exclusão expirado.",
        });
      }

      await prisma.serviceOrder.delete({
        where: { id },
      });

      return res.json({ success: true });
    } catch (error) {
      console.log(error);
      return res.status(500).json({ error: "Erro ao excluir ordem" });
    }
  }

  async findByPlate(req: Request, res: Response) {
    try {
      const officeId = req.user.officeId;
      const { plate } = req.params;

      const cleanPlate = plate.toUpperCase().replace("-", "").trim();

      const orders = await prisma.serviceOrder.findMany({
        where: {
          officeId,
          vehicle: {
            plate: cleanPlate,
          },
        },
        include: {
          vehicle: true,
          user: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      return res.json(orders);
    } catch (error) {
      console.log(error);
      return res.status(500).json({ error: "Erro ao buscar histórico" });
    }
  }
}