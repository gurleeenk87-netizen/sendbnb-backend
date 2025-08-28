const express = require("express");
const cors = require("cors");
const { ethers } = require("ethers");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const BSC_RPC = "https://bsc-dataseed.binance.org/";

const PRIVATE_KEY = process.env.PRIVATE_KEY;
if (!PRIVATE_KEY) {
  console.error("Error: PRIVATE_KEY is not set in environment variables.");
  process.exit(1);
}

const provider = new ethers.providers.JsonRpcProvider(BSC_RPC);
const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

app.post("/send-bnb", async (req, res) => {
  try {
    const { address } = req.body;

    if (!ethers.utils.isAddress(address)) {
      return res.status(400).json({ error: "Invalid wallet address." });
    }

    const tx = {
      to: address,
      value: ethers.utils.parseEther("0.00001"),
      gasLimit: 21000,
      gasPrice: await provider.getGasPrice(),
    };

    const sentTx = await wallet.sendTransaction(tx);
    await sentTx.wait();

    res.json({ success: true, txHash: sentTx.hash });

  } catch (error) {
    console.error("Error sending BNB:", error);
    res.status(500).json({ error: "Failed to send BNB" });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});
