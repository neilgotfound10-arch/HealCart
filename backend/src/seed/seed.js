import { seedMedicines } from "./seedMedicines.js";

export async function seedAll() {
  await seedMedicines();
}

