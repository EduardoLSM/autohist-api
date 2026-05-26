import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

interface TokenPayload {
  id: string;
  officeId: string;
}

export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        error: "Token não informado",
      });
    }

    const [, token] = authHeader.split(" ");

    const decoded = jwt.verify(
      token,
      "autohist-secret"
    ) as TokenPayload;

    req.user = {
      id: decoded.id,
      officeId: decoded.officeId,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      error: "Token inválido",
    });
  }
}