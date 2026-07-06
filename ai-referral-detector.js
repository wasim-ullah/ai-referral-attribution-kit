/**
 * AI Referral Attribution Kit
 * ai-referral-detector.js
 *
 * Detects whether the current visitor arrived via an AI answer engine
 * (ChatGPT, Perplexity, Gemini, Claude, Copilot, You.com, Poe, Arc) and
 * exposes that as:
 *   1. A dataLayer push (for GTM / GA4 custom channel + custom dimension)
 *   2. A hidden form field (for lead capture / CRM tagging)
 *   3. A sessionStorage value (so it survives multi-page sessions before
 *      a form is ever submitted)
 *
 * Install: paste this in a GTM Custom HTML tag firing on All Pages,
 * or drop it in your site's <head>.
 *
 * KNOWN LIMITATION: agentic browsers (e.g. ChatGPT Operator, Claude in
 * Chrome) frequently do not send a standard HTTP referrer at all. This
 * script catches referrer-based AI traffic only. It is a meaningful
 * improvement over GA4's default bucketing, not a complete solution.
 */
(function () {
  var AI_REFERRERS = {
    'chatgpt.com': 'ChatGPT',
    'chat.openai.com': 'ChatGPT',
    'perplexity.ai': 'Perplexity',
    'www.perplexity.ai': 'Perplexity',
    'gemini.google.com': 'Gemini',
    'bard.google.com': 'Gemini',
    'copilot.microsoft.com': 'Copilot',
    'www.bing.com': 'Copilot/Bing Chat',
    'claude.ai': 'Claude',
    'you.com': 'You.com',
    'poe.com': 'Poe',
    'arc.net': 'Arc (Browser AI)'
  };

  var STORAGE_KEY = 'ai_referral_source';

  function getHostname(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch (e) {
      return null;
    }
  }

  function detectAIReferral() {
    // 1. Check if we already tagged this session
    var existing = sessionStorage.getItem(STORAGE_KEY);
    if (existing) return existing;

    // 2. Check document.referrer against known AI domains
    var refHost = getHostname(document.referrer);
    if (refHost) {
      for (var domain in AI_REFERRERS) {
        if (refHost === domain.replace(/^www\./, '')) {
          var source = AI_REFERRERS[domain];
          sessionStorage.setItem(STORAGE_KEY, source);
          return source;
        }
      }
    }

    // 3. Check for common AI-tool UTM conventions as a fallback signal
    //    (some AI platforms append utm_source=chatgpt.com etc.)
    var params = new URLSearchParams(window.location.search);
    var utmSource = (params.get('utm_source') || '').toLowerCase();
    for (var d in AI_REFERRERS) {
      if (utmSource.indexOf(d.split('.')[0]) !== -1) {
        sessionStorage.setItem(STORAGE_KEY, AI_REFERRERS[d]);
        return AI_REFERRERS[d];
      }
    }

    return null;
  }

  var aiSource = detectAIReferral();

  // Push to dataLayer for GTM/GA4
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: 'ai_referral_detected',
    ai_referral_source: aiSource || 'none'
  });

  // Populate any hidden form fields with class "ai-referral-field"
  // (works for native forms; for GHL/HubSpot embedded forms, use the
  // dataLayer value directly in your form's hidden-field mapping instead)
  document.addEventListener('DOMContentLoaded', function () {
    var fields = document.querySelectorAll('.ai-referral-field');
    fields.forEach(function (field) {
      field.value = aiSource || '';
    });
  });

  // Expose globally in case other scripts (e.g. a GHL embed) need it
  window.__aiReferralSource = aiSource || null;
})();
