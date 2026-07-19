export const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3011
export const NODE_ENV = process.env.NODE_ENV || "development"
export const CORS_ORIGIN = process.env.CORS_ORIGIN || "*"

export const AWS_ACCESS_KEY = process.env.AWS_ACCESS_KEY || ""
export const AWS_BUCKET_NAME = process.env.AWS_BUCKET_NAME || "busan-public"
export const AWS_BUCKET_REGION = process.env.AWS_BUCKET_REGION || "ap-south-1"
export const AWS_SECRET_ACCESS_KEY = process.env.AWS_SECRET_ACCESS_KEY || ""