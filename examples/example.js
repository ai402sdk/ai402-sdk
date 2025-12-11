const { AI402, SolanaPayment } = require('ai402');

// Initialize
const ai = new AI402({ apiKey: 'your-api-key' });

async function main() {
  // Generate image
  const image = await ai.image('A sunset over mountains');
  console.log('Image:', image);

  // Generate video  
  const video = await ai.video('Ocean waves on a beach');
  console.log('Video:', video);

  // Generate voice
  const audio = await ai.voice('Hello from AI402!');
  console.log('Audio:', audio);

  // Get prices
  const prices = await ai.prices();
  console.log('Prices:', prices);
}

// Pay with Solana
async function buyCredits() {
  const payment = new SolanaPayment();
  
  // Check how much SOL for 1000 credits
  console.log('1000 credits =', payment.toSol(1000), 'SOL');
  
  // Pay (requires private key)
  const result = await payment.pay('your-base58-private-key', 0.1);
  console.log('Paid!', result.credits, 'credits');
  console.log('TX:', result.explorer);
}

main().catch(console.error);
