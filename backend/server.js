import "dotenv/config";
import cors from "cors";
import express from "express";
import productsRouter from "./routes/products.js";

const app = express();
const port = Number(process.env.PORT) || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  }),
);
app.use(express.json());

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok", service: "AY CRAFT API" });
});

app.use("/api/products", productsRouter);

app.use((request, response) => {
  response.status(404).json({ message: `Route not found: ${request.path}` });
});

app.listen(port, () => {
  console.log(`AY CRAFT API listening on http://localhost:${port}`);
});
