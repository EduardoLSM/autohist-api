import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

function cleanCnpj(cnpj: string) {
  return String(cnpj || "").replace(/\D/g, "");
}

export class CompanyController {
  async create(req: Request, res: Response) {
    try {
      const {
        name,
        cnpj,
        phone,
        state,
        city,
        email,
        password,
        ownerName,
      } = req.body;

      if (!name || !cnpj || !phone || !state || !city || !email || !password || !ownerName) {
        return res.status(400).json({
          error: "Preencha todos os campos obrigatórios.",
        });
      }

      const normalizedCnpj = cleanCnpj(cnpj);
      const normalizedEmail = String(email).toLowerCase().trim();

      if (normalizedCnpj.length !== 14) {
        return res.status(400).json({
          error: "CNPJ inválido.",
        });
      }

      const cnpjExists = await prisma.office.findUnique({
        where: {
          cnpj: normalizedCnpj,
        },
      });

      if (cnpjExists) {
        return res.status(409).json({
          error: "Já existe uma empresa cadastrada com este CNPJ.",
        });
      }

      const emailExists = await prisma.office.findUnique({
        where: {
          email: normalizedEmail,
        },
      });

      if (emailExists) {
        return res.status(409).json({
          error: "Já existe uma empresa cadastrada com este email.",
        });
      }

      const userEmailExists = await prisma.user.findUnique({
        where: {
          email: normalizedEmail,
        },
      });

      if (userEmailExists) {
        return res.status(409).json({
          error: "Este email já está vinculado a um usuário.",
        });
      }

      const result = await prisma.office.create({
        data: {
          name,
          cnpj: normalizedCnpj,
          phone,
          state,
          city,
          email: normalizedEmail,
          password,
          users: {
            create: {
              name: ownerName,
              username: normalizedEmail,
              email: normalizedEmail,
              password,
              jobTitle: "Administrador",
              role: "OWNER",
              canCreateOrders: true,
              canEditHistory: true,
              canDeleteRecords: true,
              canSearchHistory: true,
              canViewAllOrders: true,
              canManageEmployees: true,
            },
          },
        },
        include: {
          users: true,
        },
      });

      return res.status(201).json(result);
    } catch (error) {
      console.log(error);

      return res.status(500).json({
        error: "Erro ao cadastrar empresa.",
      });
    }
  }
}