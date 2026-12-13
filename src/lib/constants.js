// Must match CATEGORIES in the server index.js
export const CATEGORIES = [
  "Classic Pizzas",
  "Vegetarian Pizzas",
  "Meat Lovers",
  "Specialty / Gourmet Pizzas",
  "Sides & Appetizers",
  "Beverages & Desserts",
];

export const formatPrice = (value) => `$${Number(value).toFixed(2)}`;