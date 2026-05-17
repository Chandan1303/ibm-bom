# IBM Bob API Integration Guide

## Overview
This project now supports IBM Bob as the primary AI provider for repository analysis, code explanation, and documentation generation.

## Configuration

### 1. Environment Variables
Add the following to your `backend/.env` file:

```env
# Set IBM Bob as the active provider
AI_PROVIDER=ibm-bob

# IBM Bob API credentials
IBM_BOB_API_KEY=your_ibm_bob_api_key_here
IBM_BOB_API_URL=https://api.ibm-bob.com
```

### 2. Get Your IBM Bob API Key
1. Visit the IBM Bob API portal
2. Sign up or log in to your account
3. Generate an API key
4. Copy the key to your `.env` file

## How It Works

### Architecture
The `ibmBobAdapter.js` service now includes IBM Bob as the primary AI provider:

```javascript
AI_PROVIDER=ibm-bob  // Uses IBM Bob API
AI_PROVIDER=groq     // Falls back to Groq (free)
AI_PROVIDER=grok     // Falls back to xAI Grok
AI_PROVIDER=gemini   // Falls back to Google Gemini
AI_PROVIDER=local    // Uses rule-based local analysis
```

### API Integration
IBM Bob is integrated through the `_callIBMBob()` method which:
- Sends repository context to IBM Bob API
- Receives AI-powered analysis
- Returns structured insights

### Endpoints Using IBM Bob

1. **Repository Analysis** (`POST /api/analyze/:id`)
   - Analyzes codebase architecture
   - Identifies workflows and patterns
   - Generates quality scores
   - Provides improvement recommendations

2. **File Explanation** (`POST /api/explain/file`)
   - Explains file purpose and functionality
   - Identifies key functions and classes
   - Maps dependencies
   - Provides usage examples

3. **Documentation Generation** (`POST /api/generate/documentation/:id`)
   - Generates README.md
   - Creates setup guides
   - Documents architecture
   - Produces onboarding guides

4. **Repository Chat** (via chatbot)
   - Answers questions about the codebase
   - Provides contextual explanations
   - Suggests improvements

## API Request Format

IBM Bob expects requests in this format:

```json
{
  "messages": [
    {
      "role": "system",
      "content": "You are an expert code analyst..."
    },
    {
      "role": "user",
      "content": "Analyze this repository..."
    }
  ],
  "temperature": 0.3,
  "max_tokens": 1500
}
```

## Response Handling

The adapter handles various IBM Bob response formats:
- Standard OpenAI-compatible format: `data.choices[0].message.content`
- Direct response format: `data.response`
- Simple text format: `data.text`

## Fallback Strategy

If IBM Bob API fails or is unavailable:
1. **First**: Try alternative AI providers (Groq, Grok, Gemini)
2. **Last Resort**: Use local rule-based analysis

This ensures the application always provides results, even without API access.

## Testing IBM Bob Integration

### 1. Test API Connection
```bash
curl -X POST https://api.ibm-bob.com/v1/chat/completions \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [{"role": "user", "content": "Hello"}],
    "temperature": 0.3,
    "max_tokens": 100
  }'
```

### 2. Test Repository Analysis
1. Upload a repository ZIP file
2. Click "Analyze Repository"
3. Check backend logs for IBM Bob API calls
4. Verify analysis results are returned

### 3. Monitor Logs
```bash
cd backend
npm run dev
# Watch for: "Using AI provider: ibm-bob"
```

## Troubleshooting

### Error: "IBM_BOB_API_KEY not set"
**Solution**: Add your API key to `backend/.env`

### Error: "Empty response from IBM Bob"
**Solution**: 
- Check API key validity
- Verify IBM_BOB_API_URL is correct
- Check IBM Bob API status

### Error: "HTTP 401: Unauthorized"
**Solution**: Your API key may be invalid or expired

### Error: "HTTP 429: Rate Limit"
**Solution**: You've exceeded your API quota. Wait or upgrade plan.

## Switching Providers

To switch between AI providers, update `AI_PROVIDER` in `.env`:

```env
# Use IBM Bob (recommended)
AI_PROVIDER=ibm-bob

# Use Groq (free alternative)
AI_PROVIDER=groq

# Use local analysis (no API needed)
AI_PROVIDER=local
```

## Benefits of IBM Bob Integration

✅ **Enterprise-grade AI** - IBM's powerful language models
✅ **Code-specialized** - Trained on software engineering tasks
✅ **Accurate analysis** - Better understanding of code patterns
✅ **Comprehensive insights** - Detailed architecture analysis
✅ **Smart recommendations** - Actionable improvement suggestions

## API Costs

Check IBM Bob pricing at their official website. The adapter is configured to:
- Use reasonable token limits (1500 max)
- Cache results to minimize API calls
- Provide local fallback to reduce costs

## Support

For IBM Bob API issues:
- Visit IBM Bob documentation
- Contact IBM Bob support
- Check API status page

For integration issues:
- Check `backend/src/services/ibmBobAdapter.js`
- Review backend logs
- Verify environment variables

---

**Last Updated**: 2026-05-17
**Status**: ✅ IBM Bob Integration Active