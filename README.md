# AI Referral Attribution Kit

**GA4 buckets every ChatGPT/Perplexity/Gemini/Claude referral as generic "Referral" traffic — indistinguishable from a random blog link. This kit fixes that, and tags the leads that come from it.**

## The problem

AI answer engines are now a real traffic and lead source. But:

- GA4 has no native concept of "AI referral" — it lands in the same bucket as any other referral link
- Even if you notice the traffic, nothing tells your CRM/sales team that a specific lead came from an AI answer engine
- As agentic browsers grow (ChatGPT Operator, Claude in Chrome, and similar), this blind spot gets bigger, not smaller

Most current guidance on this is a manual blog-post walkthrough. This kit packages the whole thing: detection → GA4 channel → CRM lead tag, in one place.

## What's in this repo

```
ai-referral-attribution-kit/
├── snippets/
│   └── ai-referral-detector.js      # client-side detection + dataLayer push
├── docs/
│   └── GA4_GTM_SETUP.md             # step-by-step GTM/GA4 config
└── n8n/
    └── ai-referral-lead-tagging.workflow.json   # importable n8n workflow
```

## Quick start

1. Add `snippets/ai-referral-detector.js` to your site (via GTM Custom HTML tag or directly in `<head>`).
2. Follow `docs/GA4_GTM_SETUP.md` to wire it into a GA4 custom channel group and custom dimension — now "AI Referral" traffic shows up as its own line in Acquisition reports, not buried in Referral.
3. Import `n8n/ai-referral-lead-tagging.workflow.json` into n8n. Point it at your CRM (defaults to GoHighLevel's contact API; swap the HTTP Request node for HubSpot, Salesforce, or anything with a webhook/API).
4. Pass the `ai_referral_source` value from the script into your form submission payload (native form, GHL form, or embedded form — see comments in the workflow).

## What it detects

Referrer-based detection for: ChatGPT, Perplexity, Gemini, Claude, Copilot/Bing Chat, You.com, Poe, Arc. Falls back to common `utm_source` conventions some AI tools append.

## What it doesn't do

- It cannot detect agentic-browser sessions that send no referrer at all (this is a known, unsolved industry-wide gap — see `docs/GA4_GTM_SETUP.md`)
- It is not a citation/visibility tracker (are you *cited* by AI answers) — that's a separate, more crowded tooling space (GEO/AEO tools). This is purely about attributing traffic and leads *after* the click.

## Contributing

PRs adding detection for other AI platforms, other CRM integrations (HubSpot, Salesforce, Zoho), or a native GTM template (rather than Custom HTML) are welcome.

## License

MIT
