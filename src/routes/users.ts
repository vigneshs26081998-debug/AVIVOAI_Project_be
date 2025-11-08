import type { Request, Response, NextFunction } from "express";
import { Router } from "express";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../db/pool";
import type { UserInput, UserRecord } from "../models/user";

type UserRow = RowDataPacket & {
  id: number;
  first_name: string;
  last_name: string;
  company_name: string;
  role: string;
  country: string;
};

const BASE_SELECT = `SELECT id,
                            first_name,
                            last_name,
                            company_name,
                            role,
                            country
                       FROM users`;

const usersRouter = Router();

const mapRowToUser = (row: UserRow): UserRecord => ({
  id: row.id,
  firstName: row.first_name,
  lastName: row.last_name,
  companyName: row.company_name,
  role: row.role,
  country: row.country,
});

const sanitizeUserInput = (data: unknown): UserInput | null => {
  if (typeof data !== "object" || data === null) {
    return null;
  }

  const { firstName, lastName, companyName, role, country } = data as Record<
    string,
    unknown
  >;

  const values = { firstName, lastName, companyName, role, country };

  for (const [key, value] of Object.entries(values)) {
    if (typeof value !== "string" || value.trim().length === 0) {
      return null;
    }
  }

  return {
    firstName: (firstName as string).trim(),
    lastName: (lastName as string).trim(),
    companyName: (companyName as string).trim(),
    role: (role as string).trim(),
    country: (country as string).trim(),
  };
};

const findUserById = async (id: number): Promise<UserRecord | null> => {
  const [rows] = await pool.query<UserRow[]>(`${BASE_SELECT} WHERE id = ?`, [
    id,
  ]);
  if (rows.length === 0) {
    return null;
  }
  return mapRowToUser(rows[0]);
};

usersRouter.get(
  "/",
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const [rows] = await pool.query<UserRow[]>(`${BASE_SELECT} ORDER BY id`);
      const users: UserRecord[] = rows.map(mapRowToUser);

      res.json({ users });
    } catch (error) {
      next(error);
    }
  }
);

usersRouter.post(
  "/",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const payload = sanitizeUserInput(req.body);
      if (!payload) {
        return res.status(400).json({ message: "Invalid user payload" });
      }

      const [result] = await pool.execute<ResultSetHeader>(
        `INSERT INTO users (first_name, last_name, company_name, role, country)
       VALUES (?, ?, ?, ?, ?)`,
        [
          payload.firstName,
          payload.lastName,
          payload.companyName,
          payload.role,
          payload.country,
        ]
      );

      const createdUser = await findUserById(result.insertId);
      if (!createdUser) {
        return res
          .status(500)
          .json({ message: "Unable to retrieve created user" });
      }

      res.status(201).json({ user: createdUser });
    } catch (error) {
      next(error);
    }
  }
);

usersRouter.put(
  "/:id",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = Number.parseInt(req.params.id, 10);
      if (!Number.isFinite(id)) {
        return res.status(400).json({ message: "Invalid user id" });
      }

      const payload = sanitizeUserInput(req.body);
      if (!payload) {
        return res.status(400).json({ message: "Invalid user payload" });
      }

      const [result] = await pool.execute<ResultSetHeader>(
        `UPDATE users
          SET first_name = ?,
              last_name = ?,
              company_name = ?,
              role = ?,
              country = ?
        WHERE id = ?`,
        [
          payload.firstName,
          payload.lastName,
          payload.companyName,
          payload.role,
          payload.country,
          id,
        ]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "User not found" });
      }

      const updatedUser = await findUserById(id);
      if (!updatedUser) {
        return res
          .status(500)
          .json({ message: "Unable to retrieve updated user" });
      }

      res.json({ user: updatedUser });
    } catch (error) {
      next(error);
    }
  }
);

usersRouter.delete(
  "/:id",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = Number.parseInt(req.params.id, 10);
      if (!Number.isFinite(id)) {
        return res.status(400).json({ message: "Invalid user id" });
      }

      const [result] = await pool.execute<ResultSetHeader>(
        "DELETE FROM users WHERE id = ?",
        [id]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "User not found" });
      }

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
);

export default usersRouter;
