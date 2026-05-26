import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

export class UserController {
  async create(req: Request, res: Response) {
    try {
      const {
        name,
        username,
        email,
        password,
        jobTitle,
        role,
        canCreateOrders,
        canEditHistory,
        canDeleteRecords,
        canSearchHistory,
        canViewAllOrders,
        canManageEmployees,
      } = req.body;

      const officeId = req.user.officeId;

      if (!name || !username || !email || !password || !jobTitle) {
        return res.status(400).json({
          error: "Preencha nome, usuário, email, senha e função.",
        });
      }

      const normalizedEmail = String(email).toLowerCase().trim();
      const normalizedUsername = String(username).toLowerCase().trim();

      const usernameExists = await prisma.user.findUnique({
        where: {
          username: normalizedUsername,
        },
      });

      if (usernameExists) {
        return res.status(409).json({
          error: "Este usuário já existe.",
        });
      }

      const emailExists = await prisma.user.findUnique({
        where: {
          email: normalizedEmail,
        },
      });

      if (emailExists) {
        return res.status(409).json({
          error: "Este email já está cadastrado.",
        });
      }

      const user = await prisma.user.create({
        data: {
          officeId,
          name,
          username: normalizedUsername,
          email: normalizedEmail,
          password,
          jobTitle,
          role: role || "EMPLOYEE",
          canCreateOrders: Boolean(canCreateOrders),
          canEditHistory: Boolean(canEditHistory),
          canDeleteRecords: Boolean(canDeleteRecords),
          canSearchHistory: Boolean(canSearchHistory),
          canViewAllOrders: Boolean(canViewAllOrders),
          canManageEmployees: Boolean(canManageEmployees),
        },
      });

      return res.status(201).json(user);
    } catch (error) {
      console.log(error);

      return res.status(500).json({
        error: "Erro ao criar funcionário.",
      });
    }
  }

  async list(req: Request, res: Response) {
    try {
      const officeId = req.user.officeId;

      const users = await prisma.user.findMany({
        where: {
          officeId,
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      return res.json(users);
    } catch (error) {
      console.log(error);

      return res.status(500).json({
        error: "Erro ao listar funcionários.",
      });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const officeId = req.user.officeId;

      const user = await prisma.user.findFirst({
        where: {
          id,
          officeId,
        },
      });

      if (!user) {
        return res.status(404).json({
          error: "Funcionário não encontrado.",
        });
      }

      if (user.role === "OWNER") {
        return res.status(403).json({
          error: "O administrador principal não pode ser removido.",
        });
      }

      await prisma.user.delete({
        where: {
          id,
        },
      });

      return res.json({
        success: true,
      });
    } catch (error) {
      console.log(error);

      return res.status(500).json({
        error: "Erro ao remover funcionário.",
      });
    }
  }
}