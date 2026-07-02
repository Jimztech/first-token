import * as anchor from "@coral-xyz/anchor";
import { Keypair } from "@solana/web3.js";
import {
  createMint,
  getOrCreateAssociatedTokenAccount,
  mintTo,
  transfer,
  getAccount,
} from "@solana/spl-token";

async function main() {
  // Uses the provider configured via Anchor.toml / ANCHOR_PROVIDER_URL + ANCHOR_WALLET
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const connection = provider.connection;
  const payer = (provider.wallet as anchor.Wallet).payer;

  console.log("Payer:", payer.publicKey.toBase58());

  // 1. Create the mint
  const mint = await createMint(
    connection,
    payer,
    payer.publicKey, // mint authority
    null,             // freeze authority
    9                 // decimals
  );
  console.log("Mint created:", mint.toBase58());

  // 2. Create token accounts for two wallets
  const walletA = Keypair.generate();
  const walletB = Keypair.generate();

  const tokenAccountA = await getOrCreateAssociatedTokenAccount(
    connection,
    payer,
    mint,
    walletA.publicKey
  );
  const tokenAccountB = await getOrCreateAssociatedTokenAccount(
    connection,
    payer,
    mint,
    walletB.publicKey
  );
  console.log("Token account A:", tokenAccountA.address.toBase58());
  console.log("Token account B:", tokenAccountB.address.toBase58());

  // 3. Mint supply into wallet A
  await mintTo(
    connection,
    payer,
    mint,
    tokenAccountA.address,
    payer,
    1_000_000_000 // 1 token at 9 decimals
  );

  // 4. Transfer from A to B
  await transfer(
    connection,
    payer,
    tokenAccountA.address,
    tokenAccountB.address,
    walletA,
    250_000_000 // 0.25 tokens
  );

  // 5. Script balance reads
  const balA = await getAccount(connection, tokenAccountA.address);
  const balB = await getAccount(connection, tokenAccountB.address);

  console.log("Wallet A balance:", balA.amount.toString());
  console.log("Wallet B balance:", balB.amount.toString());
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});