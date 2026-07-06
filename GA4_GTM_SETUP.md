# GA4 + GTM Setup Recipe

This turns the `ai_referral_source` signal from `ai-referral-detector.js` into
a proper GA4 custom channel and a queryable dimension — instead of everything
landing in the generic "Referral" bucket.

## 1. Install the detector script

In GTM, create a **Custom HTML tag**:
- Trigger: All Pages
- Paste the contents of `snippets/ai-referral-detector.js`

## 2. Create a GTM Data Layer Variable

- Variable name: `DLV - AI Referral Source`
- Data Layer Variable Name: `ai_referral_source`

## 3. Create a GA4 Event tag (or extend your existing pageview tag)

- Trigger: Custom Event → event name `ai_referral_detected`
- Event parameter: `ai_referral_source` → `{{DLV - AI Referral Source}}`

## 4. Register it as a GA4 Custom Dimension

GA4 Admin → Custom definitions → Create custom dimension
- Dimension name: `AI Referral Source`
- Scope: Event
- Event parameter: `ai_referral_source`

## 5. Build the custom channel group

GA4 Admin → Data display → Channel groups → Create custom channel group
- New channel name: **Artificial Intelligence**
- Condition: `AI Referral Source` exists and does not equal `none`
- **Important**: order this channel ABOVE "Referral" in the list — GA4
  evaluates channel group conditions top-down, and Referral is a catch-all
  that will otherwise swallow this traffic first.

## 6. (Optional) Feed it into the n8n lead-tagging workflow

If a visitor converts on a form, pass `window.__aiReferralSource` (or the
hidden field populated by the script) as a parameter in your form's webhook
payload. See `../n8n/ai-referral-lead-tagging.workflow.json`.

## Known limitations

- Agentic browsers (ChatGPT Operator, Claude in Chrome, similar) often
  don't send a standard referrer header at all — this catches referrer-based
  and UTM-based AI traffic, not agent-driven sessions with no referrer.
- GA4's own default bot/spam filtering is unrelated to this and still applies
  on top.
- This is attribution, not citation tracking — it tells you what happened
  after a click, not whether you're being cited in AI answers upstream.
