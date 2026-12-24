import { resolveActions } from "@/lib/utils";
export * from "./types";
import { findAll } from "./actions/find-all";
import { find } from "./actions/find";
import { categories } from "./actions/categories";
import { instructors } from "./actions/instructors";
import { reviews } from "./actions/reviews";
import { questions } from "./actions/questions";
import { question } from "./actions/question";
import { products } from "./actions/products";
import { product } from "./actions/product";
export const catalog = resolveActions({
  findAll,
  find,
  categories,
  instructors,
  reviews,
  questions,
  question,
  products,
  product,
});
