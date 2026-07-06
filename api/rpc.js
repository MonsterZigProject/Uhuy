import { Uploader } from "@irys/upload";
import { Matic } from "@irys/upload-ethereum";

export default async function handler(req, res) {
  const FileType = await import('file-type');

  if (req.method !== 'POST') {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  try {
const { method, params = {} } = req.body ?? {};
const { privateKey, fileData, rpcEndpoint } = params;

if (method === "getArweaveBalance") {

    if (
    !privateKey ||
    !rpcEndpoint ||
    !rpcEndpoint.trim()
) {
    return res.status(400).json({
        error: "Missing privateKey or rpcEndpoint"
    });
}

const rpc = rpcEndpoint.trim();

const irys = await Uploader(Matic)
    .withRpc(rpc)
    .withWallet(privateKey);

    const balance = await irys.getBalance();

    return res.status(200).json({
        balance: balance.toString()
    });
}

    if (method === "uploadToArweave") {

    if (
    !privateKey ||
    !fileData ||
    !rpcEndpoint ||
    !rpcEndpoint.trim()
) {
    return res.status(400).json({
        error: "Missing privateKey, fileData or rpcEndpoint"
    });
}


      const buffer = Buffer.from(fileData, 'base64');

if (buffer.length === 0) {
    return res.status(400).json({
        error: "Invalid or empty Base64 data."
    });
}

const detectedType = await FileType.fileTypeFromBuffer(buffer);
const contentType = detectedType
    ? detectedType.mime
    : "application/octet-stream";

const rpc = rpcEndpoint.trim();

const irys = await Uploader(Matic)
    .withRpc(rpc)
    .withWallet(privateKey);

      const price = await irys.getPrice(buffer.length);

if (!price) {
    return res.status(500).json({
        error: "Failed to retrieve upload price."
    });
}

const balance =
    BigInt(await irys.getBalance());

const required =
    BigInt(price);

if (balance < required) {

    await irys.fund(
        (required - balance).toString()
    );

}

		   // create, sign, upload
     const result =
    await irys.upload(buffer,{

        tags:[

            {
                name:"Content-Type",
                value:contentType
            }

        ]

    });
	
	if (!result || !result.id) {
    return res.status(500).json({
        error: "Upload completed but transaction ID was not returned."
    });
}
	
	      console.log("Upload result:", result);console.log(
  "✅ Uploaded:",
  `https://gateway.irys.xyz/${result.id}`
);

    return res.status(200).json({

    result:
        `https://gateway.irys.xyz/${result.id}`,

    id:
        result.id,

    contentType,

    upload:result
	
	

});


        
      }

  

  
	return res.status(400).json({
    error: "Unknown method"
});

 } catch (err) {
    console.error("Server error:", err);
    return res.status(500).json({ error: err.message || "Internal server error" });
  }
}
