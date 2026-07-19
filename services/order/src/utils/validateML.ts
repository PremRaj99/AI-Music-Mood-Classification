import axios from "axios";
import { SMILE_EMAIL, SMILE_KEY, SMILE_UID } from "../constant";
import md5 from "md5";
import querystring from "querystring";
export async function checkRoleUsingSmileOne(
    userid: string,
    zoneid: string,
    region: string = "philippines",
    productid: string = "212"
) {
    const time = Math.floor(Date.now() / 1000);
    const sign = generateSignature(userid, zoneid, time, productid);

    try {
        const apiUrl =
            region === "brazil"
                ? "https://www.smile.one/br/smilecoin/api/getrole"
                : "https://www.smile.one/ph/smilecoin/api/getrole";
        const response = await axios.post(
            apiUrl,
            querystring.stringify({
                email: SMILE_EMAIL,
                uid: SMILE_UID,
                userid,
                zoneid,
                product: "mobilelegends",
                productid: productid,
                time,
                sign,
            }),
            {
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                },
            }
        );

        return response.data;
    } catch (error) {
        console.error(
            "Error:",
            (error as any).response ? (error as any).response.data : (error as any).message
        );
    }
}

function generateSignature(userid: string, zoneid: string, time: number, productid: string) {
    const uid = SMILE_UID;
    const email = SMILE_EMAIL;
    const product = "mobilelegends";
    const mKey = SMILE_KEY;

    // GENERATING SIGN
    const signArr = {
        uid,
        email,
        product,
        time,
        userid,
        zoneid,
        productid,
    };
    const sortedSignArr = Object.fromEntries(Object.entries(signArr).sort());
    const str =
        Object.keys(sortedSignArr)
            .map((key) => `${key}=${sortedSignArr[key]}`)
            .join("&") +
        "&" +
        mKey;

    const sign = md5(md5(str));

    return sign;
}