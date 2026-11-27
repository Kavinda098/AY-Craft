import { Router } from "express";
import { products } from "../data/products.js";

const router = Router();

router.get("/", (request, response) => {
  const { category, search } = request.query;
  let results = products;

  if (typeof category === "string" && category !== "All") {
    results = results.filter(
      (product) => product.category.toLowerCase() === category.toLowerCase(),
    );
  }

  if (typeof search === "string" && search.trim()) {
    const term = search.trim().toLowerCase();
    results = results.filter((product) =>
      `${product.name} ${product.subtitle} ${product.category}`
        .toLowerCase()
        .includes(term),
    );
  }

  response.json({ products: results });
});

router.get("/:id", (request, response) => {
  const product = products.find((item) => item.id === request.params.id);

  if (!product) {
    return response.status(404).json({ message: "Product not found." });
  }

  return response.json({ product });
});

export default router;
