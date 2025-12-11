/**
 * AI402 SDK
 * https://ai402.net
 * 
 * @example
 * const ai = new AI402({ apiKey: 'your-key' });
 * const imageUrl = await ai.image('A cat in space');
 * const videoUrl = await ai.video('Ocean waves');
 * const audioUrl = await ai.voice('Hello world');
 */

import {
  Connection,
  PublicKey,
  Transaction,
  SystemProgram,
  LAMPORTS_PER_SOL,
  Keypair,
  sendAndConfirmTransaction,
} from '@solana/web3.js';

// ============================================
// Types
// ============================================

export interface AI402Config {
  apiKey: string;
  baseUrl?: string;
}

export interface GenerationResult {
  success: boolean;
  url: string;
  credits_used: number;
}

export interface PaymentResult {
  signature: string;
  credits: number;
  explorer: string;
}

// ============================================
// AI402 Client
// ============================================

export class AI402 {
  private apiKey: string;
  private baseUrl: string;

  constructor(config: AI402Config) {
    this.apiKey = config.apiKey;
    this.baseUrl = (config.baseUrl || 'https://ai402.net').replace(/\/$/, '');
  }

  private async request(endpoint: string, options: RequestInit = {}): Promise<any> {
    const headers: Record<string, string> = { 'X-API-Key': this.apiKey };

    if (!(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }

    const res = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: { ...headers, ...(options.headers as Record<string, string>) },
    });

    const data = await res.json();

    if (!res.ok) {
      const err = new Error(data.message || data.error || 'API Error') as any;
      err.code = res.status;
      err.required = data.required;
      err.available = data.available;
      throw err;
    }

    return data;
  }

  // ============================================
  // Generation
  // ============================================

  /** Generate image from prompt */
  async image(prompt: string, image?: Buffer): Promise<string> {
    const formData = new FormData();
    formData.append('prompt', prompt);
    if (image) formData.append('image', new Blob([image]), 'input.png');

    const result: GenerationResult = await this.request('/v1/image', { 
      method: 'POST', 
      body: formData 
    });
    return result.url;
  }

  /** Generate video from prompt */
  async video(prompt: string, image?: Buffer): Promise<string> {
    const formData = new FormData();
    formData.append('prompt', prompt);
    if (image) formData.append('image', new Blob([image]), 'input.png');

    const result: GenerationResult = await this.request('/v1/video', { 
      method: 'POST', 
      body: formData 
    });
    return result.url;
  }

  /** Generate speech from text */
  async voice(text: string): Promise<string> {
    const result: GenerationResult = await this.request('/v1/voice', {
      method: 'POST',
      body: JSON.stringify({ text }),
    });
    return result.url;
  }

  /** Alias for voice() */
  async tts(text: string): Promise<string> {
    return this.voice(text);
  }

  // ============================================
  // Info
  // ============================================

  /** Get pricing */
  async prices(): Promise<{ image: number; video: number; voice: number }> {
    return (await this.request('/prices')).prices;
  }

  /** Get packages */
  async packages(): Promise<Record<string, { credits: number; price: number }>> {
    return (await this.request('/packages')).packages;
  }

  /** Health check */
  async health(): Promise<{ status: string; version: string }> {
    return this.request('/health');
  }
}

// ============================================
// Solana Payments
// ============================================

const AI402_WALLET = 'AI4o2nJGG1BQH3HmGbTkRW4dyaF4YfCHBj8ruCBhpump';
const CREDITS_PER_SOL = 5000;

export class SolanaPayment {
  private connection: Connection;
  private recipient: PublicKey;

  constructor(rpc = 'https://api.mainnet-beta.solana.com') {
    this.connection = new Connection(rpc, 'confirmed');
    this.recipient = new PublicKey(AI402_WALLET);
  }

  /** Credits for SOL amount */
  toCredits(sol: number): number {
    return Math.floor(sol * CREDITS_PER_SOL);
  }

  /** SOL needed for credits */
  toSol(credits: number): number {
    return credits / CREDITS_PER_SOL;
  }

  /** Get recipient wallet */
  wallet(): string {
    return AI402_WALLET;
  }

  /** Pay with base58 private key */
  async pay(privateKey: string, sol: number): Promise<PaymentResult> {
    const bs58 = await import('bs58');
    const keypair = Keypair.fromSecretKey(bs58.default.decode(privateKey));

    const tx = new Transaction().add(
      SystemProgram.transfer({
        fromPubkey: keypair.publicKey,
        toPubkey: this.recipient,
        lamports: Math.round(sol * LAMPORTS_PER_SOL),
      })
    );

    const signature = await sendAndConfirmTransaction(this.connection, tx, [keypair]);

    return {
      signature,
      credits: this.toCredits(sol),
      explorer: `https://solscan.io/tx/${signature}`,
    };
  }

  /** Verify payment */
  async verify(signature: string): Promise<{ ok: boolean; credits?: number }> {
    const tx = await this.connection.getTransaction(signature, {
      commitment: 'confirmed',
      maxSupportedTransactionVersion: 0,
    });

    if (!tx || tx.meta?.err) return { ok: false };

    const keys = tx.transaction.message.getAccountKeys();
    const idx = keys.staticAccountKeys.findIndex(k => k.equals(this.recipient));
    if (idx === -1) return { ok: false };

    const lamports = (tx.meta?.postBalances[idx] || 0) - (tx.meta?.preBalances[idx] || 0);
    if (lamports <= 0) return { ok: false };

    return { ok: true, credits: this.toCredits(lamports / LAMPORTS_PER_SOL) };
  }

  /** Get balance */
  async balance(address: string): Promise<number> {
    return (await this.connection.getBalance(new PublicKey(address))) / LAMPORTS_PER_SOL;
  }
}

// ============================================
// Export
// ============================================

export default AI402;
