import { Injectable } from '@nestjs/common';

@Injectable()
export class QueryBuilderService {
  buildQueries(analysis: any): string[] {
    const queries: string[] = [];

    const targetStyle = analysis.targetStyle || 'fashion';
    const gender = analysis.gender || 'unisex';
    const category = analysis.category || '';
    const color = analysis.color || '';
    const searchKeyword = analysis.searchKeyword || '';

    // ✅ จำกัดแค่ 2 queries = 2 เครดิต/ครั้ง (ประหยัดจาก 4 เป็น 2)

    // Query 1: searchKeyword จาก Gemini (แม่นที่สุด) หรือ fallback
    if (searchKeyword) {
      queries.push(`${gender} ${searchKeyword}`);
    } else {
      queries.push(
        `${gender} ${color} ${category} ${targetStyle} outfit lookbook`,
      );
    }

    // Query 2: style-focused เพื่อ variety
    if (searchKeyword && category) {
      queries.push(`${gender} ${targetStyle} ${category} aesthetic outfit`);
    } else {
      queries.push(`${gender} ${targetStyle} lookbook aesthetic`);
    }

    // Negative keywords — ห้ามรูปขายของ
    const baseNegative = ' -amazon -ebay -shop -store -buy -price -aliexpress';

    let styleNegative = '';
    const styleLower = targetStyle.toLowerCase();
    if (styleLower.includes('formal') || styleLower.includes('old money')) {
      styleNegative = ' -streetwear -cargo -graphic -tshirt';
    } else if (styleLower.includes('minimal')) {
      styleNegative = ' -pattern -neon -busy -logo';
    } else if (styleLower.includes('streetwear')) {
      styleNegative = ' -formal -suit -gown';
    }

    return queries.map((q) => q + baseNegative + styleNegative);
  }

  extractPrimaryColor(hex?: string): string {
    if (!hex) return '';
    const hexMap: Record<string, string> = {
      '000000': 'black',
      ffffff: 'white',
      ff0000: 'red',
      '0000ff': 'blue',
      '008000': 'green',
      a52a2a: 'brown',
      '808080': 'gray',
      ffff00: 'yellow',
      ffa500: 'orange',
      '800080': 'purple',
      ffc0cb: 'pink',
      '000080': 'navy',
    };
    const clean = hex.replace('#', '').toLowerCase();
    return hexMap[clean] || clean;
  }

  mapColorToBing(color?: string): string {
    if (!color) return '';
    const lower = color.toLowerCase();
    const map: Record<string, string> = {
      blue: 'Blue',
      navy: 'Blue',
      black: 'Black',
      white: 'White',
      red: 'Red',
      gray: 'Gray',
      grey: 'Gray',
      green: 'Green',
      brown: 'Brown',
      yellow: 'Yellow',
      orange: 'Orange',
      purple: 'Purple',
      pink: 'Pink',
      beige: 'White',
    };
    return map[lower] || '';
  }
}
