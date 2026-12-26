import type { Product } from "@/lib/types";

const searchSynonyms: Record<string, string[]> = {
  shoe: ["shoe", "shoes", "footwear", "sneaker", "sneakers", "boot", "boots"],
  shoes: ["shoe", "shoes", "footwear", "sneaker", "sneakers", "boot", "boots"],
  footwear: ["shoe", "shoes", "footwear", "sneaker", "sneakers", "boot", "boots"],
  sneaker: ["shoe", "shoes", "footwear", "sneaker", "sneakers", "boot", "boots"],
  sneakers: ["shoe", "shoes", "footwear", "sneaker", "sneakers", "boot", "boots"],
  boot: ["shoe", "shoes", "footwear", "sneaker", "sneakers", "boot", "boots"],
  boots: ["shoe", "shoes", "footwear", "sneaker", "sneakers", "boot", "boots"],
  men: ["men", "mens", "menswear", "male"],
  mens: ["men", "mens", "menswear", "male"],
  menswear: ["men", "mens", "menswear", "male"],
  women: ["women", "womens", "womenswear", "female"],
  womens: ["women", "womens", "womenswear", "female"],
  womenswear: ["women", "womens", "womenswear", "female"],
  color: ["color", "colour"],
  colour: ["color", "colour"],
  tee: ["tee", "tees", "t shirt", "t shirts", "tshirt", "tshirts"],
  tees: ["tee", "tees", "t shirt", "t shirts", "tshirt", "tshirts"],
  tshirt: ["tee", "tees", "t shirt", "t shirts", "tshirt", "tshirts"],
  tshirts: ["tee", "tees", "t shirt", "t shirts", "tshirt", "tshirts"],
  top: [
    "top",
    "tops",
    "shirt",
    "shirts",
    "tee",
    "tees",
    "t shirt",
    "t shirts",
    "blouse",
    "blouses",
    "sweater",
    "sweaters",
    "cardigan",
    "cardigans",
    "polo",
    "tank",
    "tanks",
  ],
  tops: [
    "top",
    "tops",
    "shirt",
    "shirts",
    "tee",
    "tees",
    "t shirt",
    "t shirts",
    "blouse",
    "blouses",
    "sweater",
    "sweaters",
    "cardigan",
    "cardigans",
    "polo",
    "tank",
    "tanks",
  ],
  bag: ["bag", "bags", "handbag", "handbags", "purse", "purses", "backpack", "backpacks", "tote", "totes"],
  bags: ["bag", "bags", "handbag", "handbags", "purse", "purses", "backpack", "backpacks", "tote", "totes"],
};

const productCategoryTerms: Record<string, string[]> = {
  dress: ["dress", "dresses"],
  dresses: ["dress", "dresses"],
  top: [
    "top", "tops", "shirt", "shirts", "tee", "tees", "t shirt", "t shirts",
    "blouse", "blouses", "sweater", "sweaters", "cardigan", "cardigans",
    "polo", "tank", "tanks", "hoodie", "hoodies", "sweatshirt", "sweatshirts",
  ],
  tops: [
    "top", "tops", "shirt", "shirts", "tee", "tees", "t shirt", "t shirts",
    "blouse", "blouses", "sweater", "sweaters", "cardigan", "cardigans",
    "polo", "tank", "tanks", "hoodie", "hoodies", "sweatshirt", "sweatshirts",
  ],
  shoe: ["shoe", "shoes", "sneaker", "sneakers", "boot", "boots"],
  shoes: ["shoe", "shoes", "sneaker", "sneakers", "boot", "boots"],
  footwear: ["shoe", "shoes", "sneaker", "sneakers", "boot", "boots"],
  boot: ["boot", "boots"],
  boots: ["boot", "boots"],
  sneaker: ["sneaker", "sneakers"],
  sneakers: ["sneaker", "sneakers"],
  bag: ["bag", "bags", "handbag", "handbags", "purse", "purses", "backpack", "backpacks", "tote", "totes"],
  bags: ["bag", "bags", "handbag", "handbags", "purse", "purses", "backpack", "backpacks", "tote", "totes"],
};

function normalizeSearchText(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['\u2019]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function getProductSearchText(product: Product): string {
  const categoryNames: Record<number, string> = {
    1: "men mens menswear",
    2: "women womens womenswear",
    3: "accessory accessories",
  };

  return normalizeSearchText(
    [
      product.name,
      product.shortDescription,
      product.brand,
      product.material,
      product.sku,
      product.category?.name,
      categoryNames[product.categoryId],
      ...product.variants.flatMap((variant) => [variant.color, variant.size]),
    ]
      .filter(Boolean)
      .join(" ")
  );
}

export function matchesProductSearch(product: Product, query: string): boolean {
  const queryTerms = normalizeSearchText(query).split(" ").filter(Boolean);
  if (queryTerms.length === 0) return true;

  const productText = getProductSearchText(product);
  return queryTerms.every((term) => {
    if (productCategoryTerms[term]) {
      return matchesProductCategory(product, term);
    }

    const matchingTerms = searchSynonyms[term] ?? [term];
    return matchingTerms.some((matchingTerm) => {
      const normalizedTerm = normalizeSearchText(matchingTerm);
      if (normalizedTerm.includes(" ")) {
        return productText.includes(normalizedTerm);
      }
      return productText
        .split(" ")
        .some((productWord) => productWord.startsWith(normalizedTerm));
    });
  });
}

export function matchesProductCategory(product: Product, category: string): boolean {
  const normalizedCategory = normalizeSearchText(category);
  const terms = productCategoryTerms[normalizedCategory] ?? [normalizedCategory];
  const productName = normalizeSearchText(product.name);

  return terms.some((term) => {
    const normalizedTerm = normalizeSearchText(term);
    if (normalizedTerm.includes(" ")) {
      return ` ${productName} `.includes(` ${normalizedTerm} `);
    }
    return productName.split(" ").includes(normalizedTerm);
  });
}
