import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { AddressInfo } from "net";
import express from "express";
import { router } from "../src/routes";

let server: any;
let base: string;

beforeAll(async () => {
    const app = express();
    app.use(express.json());
    app.use("/api", router);
    server = app.listen(0);
    const { port } = server.address() as AddressInfo;
    base = `http://127.0.0.1:${port}`;
});

afterAll(() => server.close());

describe("POST /api/notes validation", () => {
    it("rejects rating outside 1–5", async () => {
        const res = await request(base)
            .post("/api/notes")
            .send({ wine: "Test", rating: 7, notes: "oops" });
        expect(res.status).toBe(400);
        expect(res.body.error.code).toBe("VALIDATION");
    });
});

describe("POST /api/notes and GET /api/notes", () => {
    it("creates a note", async () => {
        const postRes = await request(base)
            .post("/api/notes")
            .send({wine: "Test Wine", rating: 5, notes: "Excellent!"});
        expect(postRes.status).toBe(201);
        expect(postRes.body.data.wine).toBe("Test Wine");
        expect(postRes.body.data.rating).toBe(5);
        expect(postRes.body.data.notes).toBe("Excellent!");
    });

    it("retrieves the created note", async () => {
        const postRes = await request(base)
            .post("/api/notes")
            .send({wine: "Test Wine", rating: 5, notes: "Excellent!"});
        const getRes = await request(base).get("/api/notes");
        expect(getRes.status).toBe(200);
        const notes = getRes.body.data;
        const createdNote = notes.find((n: any) => n.id === postRes.body.data.id);
        expect(createdNote).toBeDefined();
        expect(createdNote.wine).toBe("Test Wine");
        expect(createdNote.rating).toBe(5);
        expect(createdNote.notes).toBe("Excellent!");
    });
});