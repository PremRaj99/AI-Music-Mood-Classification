import busanAPI from "./utils/busanAPI";

(async () => {
	const data = await busanAPI.getBalance();
	console.log(data);
})();