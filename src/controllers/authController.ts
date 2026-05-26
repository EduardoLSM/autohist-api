import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma";

const JWT_SECRET = "autohist-secret";

export class AuthController {
  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          error: "Informe email e senha.",
        });
      }

      const normalizedEmail = String(email).toLowerCase().trim();

      const office = await prisma.office.findFirst({
        where: {
          email: normalizedEmail,
          password,
        },
      });

      if (office) {
        const token = jwt.sign(
          {
            id: office.id,
            officeId: office.id,
            type: "office",
          },
          JWT_SECRET,
          {
            expiresIn: "7d",
          }
        );

        return res.json({
          token,
          office,
          user: {
            id: office.id,
            officeId: office.id,
            name: office.name,
            email: office.email,
            username: office.email,
            role: "OWNER",
            jobTitle: "Administrador",
            canCreateOrders: true,
            canEditHistory: true,
            canDeleteRecords: true,
            canSearchHistory: true,
            canViewAllOrders: true,
            canManageEmployees: true,
          },
        });
      }

      const user = await prisma.user.findFirst({
        where: {
          email: normalizedEmail,
          password,
        },
        include: {
          office: true,
        },
      });

      if (!user) {
        return res.status(401).json({
          error: "Email ou senha inválidos.",
        });
      }

      const token = jwt.sign(
        {
          id: user.id,
          officeId: user.officeId,
          type: "user",
        },
        JWT_SECRET,
        {
          expiresIn: "7d",
        }
      );

      return res.json({
        token,
        office: user.office,
        user,
      });
    } catch (error) {
      console.log(error);

      return res.status(500).json({
        error: "Erro ao fazer login.",
      });
    }
  }
}