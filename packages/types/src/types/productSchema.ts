import { z } from "zod";

export const CreateProductSchema = z.object({
    name: z.string({ message: "Name is required" }).trim(),
    type: z.enum(["api", "manual"], { message: "Type is required" }),
    category: z.string({ message: "Category is required" }).trim(),
    isAvailable: z.boolean({ message: "Availability status is required" }),
    isValidation: z.boolean({ message: "Validation status is required" }),
    image: z.string({ message: "Image URL is required" }).url("Invalid URL format for image"),
    desc: z.string().optional(),
    params1: z.string({ message: "params1 is required" }),
    params2: z.string().optional(),
    option: z.array(z.string()).optional()
});

export const UpdateProductSchema = z.object({
    name: z.string().trim().optional(),
    type: z.enum(["api", "manual"]).optional(),
    category: z.string().trim().optional(),
    isAvailable: z.boolean().optional(),
    isValidation: z.boolean().optional(),
    image: z.string().url("Invalid URL format for image").optional(),
    desc: z.string().optional(),
    params1: z.string().optional(),
    params2: z.string().optional(),
    option: z.array(z.string()).optional()
});

// Single object schema (same as array's element)
export const AddItemToProductObjectSchema = z.object({
    name: z.string({ message: "Name is required" }).trim(),
    serviceId: z.string().optional(),
    costPrice: z
        .number({ message: "Cost price is required and must be a number" })
        .min(0, { message: "Cost price cannot be negative" }),
    price: z
        .number({ message: "Price is required and must be a number" })
        .min(0, { message: "Price cannot be negative" }),
    resPrice: z
        .number({ message: "Res Price is required and must be a number" })
        .min(0, { message: "Res Price cannot be negative" }),
    isAvailable: z.boolean({ message: "Availability status is required" }),
    image: z.string().url("Invalid URL format for image").optional()
}).refine(
    (data) =>
        data.costPrice === undefined ||
        data.price === undefined ||
        data.price >= data.costPrice,
    {
        message: "Price must be greater than or equal to cost price",
        path: ["price"],
    }
).refine(
    (data) =>
        data.resPrice === undefined ||
        data.costPrice === undefined ||
        data.resPrice >= data.costPrice,
    {
        message: "Reseller price must be greater than or equal to cost price",
        path: ["resPrice"],
    }
);

// Array for "add multiple"
export const AddItemToProductSchema = z.array(AddItemToProductObjectSchema);

// Single object for "update one"
export const UpdateItemSchema = AddItemToProductObjectSchema.partial();