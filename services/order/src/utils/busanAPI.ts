import axios, { AxiosInstance } from "axios";
import { BUSAN_API_KEY, BUSAN_URL } from "../constant";

class BusanGamingAPI {
    private baseURL: string;
    private apiKey: string;
    private axiosInstance: AxiosInstance;

    constructor() {
        if (!BUSAN_API_KEY || !BUSAN_URL) {
            throw new Error("Missing BUSAN_API or BUSAN_URL environment variable");
        }

        this.baseURL = BUSAN_URL;
        this.apiKey = BUSAN_API_KEY;

        this.axiosInstance = axios.create({
            baseURL: `${this.baseURL}/api-service`,
            headers: {
                "Content-Type": "application/json",
                "x-api-key": this.apiKey,
            },
        });
    }

    async getBalance() {
        const { data } = await this.axiosInstance.get("/balance");
        return data.data as { balance: string };
    }

    async order(playerId: string, zoneId: string | undefined, productId: string) {
        try {
            const { data } = await this.axiosInstance.post("/order", {
                playerId,
                zoneId,
                productId,
                currency: "USD",
            });
            console.log("data: ", data)
            return data as {
                statusCode: number;
                data: {
                    orderId: string;
                    status: "pending" | "processing" | "completed" | "cancelled" | "failed" | "refunded";
                    productId: string;
                    title: string;
                    price: string;
                };
                success: boolean;
            };
        } catch (error: any) {
            return {
                statusCode: 400,
                data: {
                    status: "failed",
                    error: error.response.data
                },
                success: false
            };
        }

    }
}

export default new BusanGamingAPI();
