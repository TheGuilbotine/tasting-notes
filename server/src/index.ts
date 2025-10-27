import express from "express";
import { router } from "./routes";

const app = express();
app.use(express.json());
app.use("/api", router);

app.get("/health", (_req, res) => res.json({ ok: true }));

const port = process.env.PORT || 3001;
app.listen(port, () => console.log(`API listening on http://localhost:${port}`));