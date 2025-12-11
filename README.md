# AI402 SDK

Official SDK for [AI402](https://ai402.net) - Generative AI API with pay-per-use pricing.

## Installation

```bash
npm install ai402
```

## Quick Start

```javascript
const { AI402 } = require('ai402');

const ai = new AI402({ apiKey: 'your-api-key' });

// Generate image
const imageUrl = await ai.image('A cat astronaut in space');

// Generate video
const videoUrl = await ai.video('Ocean waves crashing on rocks');

// Text to speech
const audioUrl = await ai.voice('Hello, welcome to AI402!');
```

## API Reference

### AI402 Client

```javascript
const ai = new AI402({
  apiKey: 'your-api-key',     // Required
  baseUrl: 'https://ai402.net' // Optional
});
```

#### Methods

| Method | Cost | Description |
|--------|------|-------------|
| `ai.image(prompt)` | 1 credit | Generate image from text |
| `ai.image(prompt, imageBuffer)` | 1 credit | Image-to-image generation |
| `ai.video(prompt)` | 50 credits | Generate video from text |
| `ai.video(prompt, imageBuffer)` | 50 credits | Image-to-video generation |
| `ai.voice(text)` | 0.5 credits | Text-to-speech |
| `ai.tts(text)` | 0.5 credits | Alias for voice() |
| `ai.prices()` | - | Get current pricing |
| `ai.packages()` | - | Get credit packages |

### Solana Payments

Pay for credits by sending SOL directly.

```javascript
const { SolanaPayment } = require('ai402');

const payment = new SolanaPayment();

// Calculate credits
payment.toCredits(0.1);  // 0.1 SOL = 500 credits
payment.toSol(1000);     // 1000 credits = 0.2 SOL

// Pay with private key
const result = await payment.pay('base58-private-key', 0.1);
console.log(result.credits);  // 500
console.log(result.explorer); // solscan link

// Verify payment
const check = await payment.verify('tx-signature');
console.log(check.ok, check.credits);
```

#### Pricing

| SOL | Credits | USD Equivalent |
|-----|---------|----------------|
| 0.1 | 500 | $5 |
| 0.4 | 2,000 | $20 |
| 1.4 | 7,000 | $70 |
| 6.0 | 30,000 | $300 |

**Rate:** 1 SOL = 5,000 credits

**Wallet:** `AI4o2nJGG1BQH3HmGbTkRW4dyaF4YfCHBj8ruCBhpump`

## Error Handling

```javascript
try {
  await ai.image('prompt');
} catch (err) {
  if (err.code === 402) {
    console.log('Need', err.required, 'credits, have', err.available);
  } else if (err.code === 401) {
    console.log('Invalid API key');
  } else {
    console.log('Error:', err.message);
  }
}
```

## TypeScript

Full TypeScript support included.

```typescript
import AI402, { SolanaPayment, GenerationResult, PaymentResult } from 'ai402';

const ai = new AI402({ apiKey: 'key' });
const url: string = await ai.image('prompt');
```

## Links

- Website: https://ai402.net
- Dashboard: https://ai402.net/account
- Docs: https://ai402.net/docs

## License

MIT
