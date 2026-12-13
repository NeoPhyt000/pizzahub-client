const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const passwordRules = [
  { key: "length", label: "At least 6 characters", test: (p) => p.length >= 6 },
  { key: "upper", label: "One uppercase letter", test: (p) => /[A-Z]/.test(p) },
  { key: "lower", label: "One lowercase letter", test: (p) => /[a-z]/.test(p) },
];

// Each validator returns an object like { email: "message" }. Empty object = valid.
export function validateSignUp({ name, email, password, role, businessName }) {
  const errors = {};
  if (name.trim().length < 2) errors.name = "Enter your full name";
  if (!emailPattern.test(email.trim())) errors.email = "Enter a valid email address";
  if (!passwordRules.every((rule) => rule.test(password))) {
    errors.password = "Password must be 6+ characters with an uppercase and a lowercase letter";
  }
  if (!["vendor", "customer"].includes(role)) errors.role = "Choose how you will use PizzaHub";
  if (role === "vendor" && businessName.trim().length < 2) errors.businessName = "Enter your restaurant name";
  return errors;
}

export function validateSignIn({ email, password }) {
  const errors = {};
  if (!emailPattern.test(email.trim())) errors.email = "Enter a valid email address";
  if (!password) errors.password = "Enter your password";
  return errors;
}