const { GoogleGenerativeAI } = require('@google/generative-ai');

class GeminiService {
  constructor() {
    // Load environment variables if not already loaded
    if (typeof process.env.GEMINI_API_KEY === 'undefined') {
      require('dotenv').config();
    }
    
    const apiKey = process.env.GEMINI_API_KEY;
    
    console.log('🔍 Checking Google Gemini API Key...');
    
    if (!apiKey) {
      console.warn('⚠️ GEMINI_API_KEY is not set in .env file');
      console.warn('💡 Get your API key from: https://aistudio.google.com/app/apikey');
      this._isConfigured = false;  // ✅ Renamed to avoid collision
      this.genAI = null;
      return;
    }
    
    // ✅ Updated to accept both AIzaSy and AQ prefixes
    if (!apiKey.startsWith('AIzaSy') && !apiKey.startsWith('AQ')) {
      console.warn('⚠️ GEMINI_API_KEY format looks invalid (should start with "AIzaSy" or "AQ")');
      this._isConfigured = false;
      this.genAI = null;
      return;
    }
    
    // Check if it's still the placeholder
    if (apiKey === 'your-google-gemini-api-key-here' || apiKey === 'AIzaSy...your-actual-key-here') {
      console.warn('⚠️ GEMINI_API_KEY is still using placeholder value');
      console.warn('💡 Add your real API key from: https://aistudio.google.com/app/apikey');
      this._isConfigured = false;
      this.genAI = null;
      return;
    }
    
    try {
      this.genAI = new GoogleGenerativeAI(apiKey);
      this._isConfigured = true;
      console.log('✅ Google Gemini initialized successfully');
    } catch (error) {
      console.error('❌ Failed to initialize Gemini:', error.message);
      this._isConfigured = false;
      this.genAI = null;
    }
  }

  /**
   * Analyze design and provide CSS suggestions using Gemini Pro Vision
   */
  async analyzeDesign(imageBuffer, comment) {
    if (!this._isConfigured || !this.genAI) {
      console.warn('⚠️ Gemini is not configured. Returning fallback response.');
      return this.getFallbackSuggestion(comment);
    }

    try {
      const base64Image = imageBuffer.toString('base64');

      // ✅ Updated to the current, supported model
      const model = this.genAI.getGenerativeModel({ 
        model: "gemini-2.5-flash"
      });

      const prompt = `You are a senior UI/UX designer and CSS expert.

A user has provided this feedback on a specific part of a design: "${comment}"

Analyze the provided image and suggest specific CSS fixes to address this feedback.

Guidelines:
1. Be specific with CSS properties and values
2. Suggest improvements like: "Add padding: 8px", "Change color to #f0f0f0"
3. If the comment is vague, interpret the most likely design issue
4. Keep responses concise and actionable (3-5 bullet points max)
5. Format as a clear recommendation

Provide 2-3 specific CSS recommendations.`;

      const result = await model.generateContent([
        prompt,
        {
          inlineData: {
            mimeType: "image/jpeg",
            data: base64Image
          }
        }
      ]);

      const response = await result.response;
      const text = response.text();
      
      return text || this.getFallbackSuggestion(comment);
      
    } catch (error) {
      console.error('Google Gemini API Error:', error);
      
      if (error.message?.includes('API key not valid')) {
        return "⚠️ Invalid Gemini API key. Please check your configuration.";
      } else if (error.message?.includes('quota')) {
        return "⚠️ API quota exceeded. Please check your Gemini usage limits.";
      } else if (error.message?.includes('permission')) {
        return "⚠️ Permission denied. Please check your Gemini API permissions.";
      }
      
      return this.getFallbackSuggestion(comment);
    }
  }

  getFallbackSuggestion(comment) {
    const fallbacks = [
      `📝 Based on your feedback: "${comment}"\n\n💡 Consider reviewing the spacing, alignment, and contrast of this element. Try adjusting padding, margin, or color values to improve visual hierarchy.`,
      `📝 Your comment: "${comment}"\n\n💡 Look into the sizing and positioning of this element. Consider using relative units (rem, em, %) for better responsiveness.`,
      `📝 Feedback received: "${comment}"\n\n💡 Check the typography and spacing. Ensure proper contrast ratio for accessibility (WCAG 2.1 AA standard).`,
      `📝 You said: "${comment}"\n\n💡 Review the visual weight and balance of this section. Consider using CSS Grid or Flexbox for better layout control.`,
      `📝 Feedback: "${comment}"\n\n💡 Examine the color scheme and contrast. Use tools like Chrome DevTools to inspect and experiment with CSS properties in real-time.`
    ];
    return fallbacks[Math.floor(Math.random() * fallbacks.length)];
  }

  isConfigured() {
    return this._isConfigured;
  }
}

module.exports = new GeminiService();