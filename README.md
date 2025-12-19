# Prefilled Zendesk UI with Inkeep

A minimal Next.js app with Inkeep integration.

## Setup

1. Add your Inkeep API key to `.env.local`:
   ```
   NEXT_PUBLIC_INKEEP_API_KEY=your_api_key_here
   ```

2. Install dependencies (already done):
   ```bash
   pnpm install
   ```

3. Run the development server:
   ```bash
   pnpm dev
   ```

4. Open [http://localhost:3000](http://localhost:3000)

## Features

- Inkeep chat button in the bottom right corner
- Search modal opens with `Cmd+K` (or `Ctrl+K` on Windows)
- AI confidence detection - automatically shows a "Create support ticket" button when AI has low confidence
- Zendesk integration - prefills support tickets with conversation context
- Debug console logs to track AI confidence levels

## Configuration

### Zendesk Integration

Update `app/components/inkeep-script.tsx` line 85 and 81:

```typescript
// Replace with your Zendesk subdomain
const url = `https://YOUR_ZENDESK_SUBDOMAIN.zendesk.com/hc/en-us/requests/new?${params.toString()}`;

// Replace with your form ID (or remove if you only have one form)
params.set("ticket_form_id", "YOUR_FORM_ID");
```

## How It Works

When a user interacts with Inkeep and the AI determines it can't answer with high confidence, a "Create a support ticket" button appears. Clicking it:

1. Collects all user questions from the conversation
2. Opens a Zendesk support form in a new tab
3. Prefills the description with the conversation context

## Debug Logs

Check your browser console to see:
- AI confidence levels for each response
- What information is being sent to Zendesk
- When support escalation is triggered
