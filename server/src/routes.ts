import { Router } from "express";
import { db } from "./db";
import { NoteCreate } from "./schema";
import type { NoteRow } from "./schema";

export const router = Router();

router.get("/notes", (_req, res) => {
    const rows = db.prepare(
        `SELECT id, wine, rating, notes, created_at
     FROM notes
     ORDER BY datetime(created_at) DESC`
    ).all() as NoteRow[];
    res.json({ data: rows });
});

router.post("/notes", (req, res) => {
    const parsed = NoteCreate.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({
            error: { code: "VALIDATION", message: parsed.error.issues }
        });
    }

    const { wine, rating, notes } = parsed.data;

    const info = db.prepare(
        `INSERT INTO notes (wine, rating, notes) VALUES (?, ?, ?)`
    ).run(wine, rating, notes ?? "");

    const row = db.prepare(
        `SELECT id, wine, rating, notes, created_at
         FROM notes
         WHERE id = ?`
    ).get(info.lastInsertRowid as number) as NoteRow;

    res.status(201).json({ data: row });
});