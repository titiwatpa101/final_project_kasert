import { Injectable, Logger } from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { promises as fs } from 'fs';

@Injectable()
export class GeminiVisionService {
  private readonly logger = new Logger(GeminiVisionService.name);

  private genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

  async analyzeOutfit(
    imagePath: string,
    userStyle: string,
    weight?: string,
    height?: string,
    skinTone?: string,
  ) {
    try {
      const imageBuffer = await fs.readFile(imagePath);
      const imageBase64 = imageBuffer.toString('base64');

      const model = this.genAI.getGenerativeModel({
        model: 'gemini-2.5-flash',
      });

      const skinToneInstruction = skinTone
        ? `User's skin tone is "${skinTone}". Use this for advice.`
        : `Detect the skin tone from the image if a person is visible. Use: fair, light, medium, tan, or deep.`;

      const prompt = `
        You are a highly accurate Fashion AI. Analyze the image for any wearable items.
        
        INPUT:
        - Style Target: ${userStyle}
        - User Data: ${weight ? weight + 'kg' : 'N/A'}, ${height ? height + 'cm' : 'N/A'} ${skinToneInstruction}

        IMPORTANT: All text values must be in English for search engine compatibility.

        INSTRUCTIONS:
        1. If you see ANY clothing, accessory, or a person wearing clothes, set "isOutfit" to true.
        2. Describe the item in "originalItem".
        3. Suggest how to style it into "${userStyle}".
        4. Detect the gender of the person or clothing style: use "male", "female", or "unisex".
        
        SCHEMA (respond ONLY with valid JSON, no markdown):
        {
          "isOutfit": boolean,
          "hasHuman": boolean,
          "gender": "male | female | unisex",
          "category": "string (e.g., shirt, hoodie, blazer)",
          "color": "string (primary color name in English, e.g., black, white, navy)",
          "targetStyle": "${userStyle}",
          "originalItem": "short description of the clothing found in English",
          "suggestedColorPalette": ["#hex1", "#hex2", "#hex3"],
          "transformationPlan": "string",
          "bodyAdvice": "string",
          "score": number (1-10),
          "searchKeyword": "specific search query for this outfit look",
          "stylingTips": ["string"]
          "skinTone": "${skinToneInstruction}",
          "skinToneAdvice": "Detailed advice on clothing colors that complement this specific skin tone",
          "skinToneColors": ["#hex1", "#hex2", "#hex3", "#hex4"],
          "skinToneAvoid": ["#hex1", "#hex2"],
          "skinToneAvoidNames": ["color name to avoid 1", "color name to avoid 2"]
        }
      `;

      const result = await model.generateContent([
        { text: prompt },
        { inlineData: { mimeType: 'image/jpeg', data: imageBase64 } },
      ]);

      const response = await result.response;
      let text = response.text().trim();

      // Strip markdown fences if present
      if (text.startsWith('```')) {
        text = text
          .replace(/^```json\n?/, '')
          .replace(/\n?```$/, '')
          .trim();
      }

      const parsed = JSON.parse(text);

      // Normalize gender fallback
      if (
        !parsed.gender ||
        !['male', 'female', 'unisex'].includes(parsed.gender)
      ) {
        parsed.gender = 'unisex';
      }

      const validTones = ['fair', 'light', 'medium', 'tan', 'deep'];
      if (!validTones.includes(parsed.skinTone)) {
        parsed.skinTone = skinTone || 'medium';
      }

      if (parsed.isOutfit === false) {
        this.logger.warn(`No outfit detected in image: ${imagePath}`);
        return { isOutfit: false, success: false };
      }

      this.logger.log(
        `Analysis Successful: ${parsed.category} (${parsed.gender})`,
      );
      return { ...parsed, success: true };
    } catch (e) {
      this.logger.error(`Analysis Error: ${e.message}`);
      return {
        isOutfit: false,
        success: false,
        error: true,
        message: 'AI Service Error (Check Model Name or API Key)',
      };
    }
  }
}