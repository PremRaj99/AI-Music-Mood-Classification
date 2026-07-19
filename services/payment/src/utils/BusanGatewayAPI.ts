import axios, { AxiosInstance } from "axios";
import { BUSAN_API_TOKEN, BUSAN_API_URL } from "../constant";
import { API_DOMAIN } from "@repo/helper";
import { ValidationError } from "@repo/errorhandler";


class BusanGateway {
    private baseURL: string;
    private apiKey: string;
    private axiosInstance: AxiosInstance;

    constructor() {
        if (!BUSAN_API_TOKEN || !BUSAN_API_URL) {
            throw new Error("Missing BUSAN_API_TOKEN or BUSAN_API_URL environment variable");
        }

        this.baseURL = BUSAN_API_URL;
        this.apiKey = BUSAN_API_TOKEN;

        this.axiosInstance = axios.create({
            baseURL: `${this.baseURL}/api`,
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
        });
    };

    async makeRequest(endpoint: string, data: object) {
        const payload = { ...data, user_token: this.apiKey };

        try {
            const response = await this.axiosInstance.post(
                endpoint,
                new URLSearchParams(payload as Record<string, string>)
            );
            return response;
        } catch (error: any) {
            // ✅ Better error handling
            console.error("BusanGateway Error:", error.response?.data || error.message);
            throw new Error(error.response?.data?.message || "BusanGateway request failed");
        }
    }

    async initate(invoiceId: string, amount: string, mobile: string, paymentNode: string, order: "order" | "recharge") {
        try {
            const res = await this.makeRequest("/create-order",
                {
                    order_id: invoiceId,
                    amount,
                    customer_mobile: mobile,
                    redirect_url: `${API_DOMAIN}/api/v1/${order}/webhook?invoiceId=${invoiceId}`,
                    remark1: paymentNode,
                    remark2: ""
                })
            console.log({
                order_id: invoiceId,
                amount,
                customer_mobile: mobile,
                redirectURL: `${API_DOMAIN}/api/v1/${order}/webhook?invoiceId=${invoiceId}`,
                remark1: paymentNode
            })

            if (res.data && res.data.status) {
                return { success: true, data: res.data.result };
            } else {
                return { success: false, data: "Error in initiating payment" };
            }
        } catch (err: any) {
            return { success: false, data: err.message };
        }
    }

    async webhook(invoceId: string) {
        try {
            const res = await this.makeRequest("/check-order-status", { order_id: invoceId })

            if (res.data && res.data.status) {
                const response = { success: res.data.status, data: res.data.result };

                if (!response || !response.success || response.success === false) {
                    throw new ValidationError("Failed to verify payment");
                }

                if (!response.data.amount || !response.data.utr) {
                    throw new ValidationError("Invalid payment response");
                }

                return response;

            } else {
                return { success: false, data: "Error in initiating payment" };
            }
        } catch (err: any) {
            return { success: false, data: err.message };
        }
    }

}

export default new BusanGateway();
