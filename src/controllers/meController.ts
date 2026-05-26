import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

export class MeController {
  async show(req: Request, res: Response) {
    try {
      const officeId = req.user.officeId;

      const office = await prisma.office.findUnique({
        where: {
          id: officeId,
        },
        include: {
          users: {
            orderBy: {
              createdAt: "desc",
            },
          },
        },
      });

      if (!office) {
        return res.status(404).json({
          error: "Empresa não encontrada.",
        });
      }

      return res.json({
        office,
      });
    } catch (error) {
      console.log(error);

      return res.status(500).json({
        error: "Erro ao buscar empresa.",
      });
    }
  }
}