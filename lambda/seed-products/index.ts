import { DynamoDBClient, BatchWriteItemCommand } from '@aws-sdk/client-dynamodb';
import { marshall } from '@aws-sdk/util-dynamodb';
import * as fs from 'fs';
import * as path from 'path';

const client = new DynamoDBClient({});
const TABLE_NAME = process.env.TABLE_NAME!;

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { current += '"'; i++; }
      else inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

async function batchWrite(items: Record<string, unknown>[]): Promise<void> {
  for (let i = 0; i < items.length; i += 25) {
    const chunk = items.slice(i, i + 25);
    await client.send(new BatchWriteItemCommand({
      RequestItems: {
        [TABLE_NAME]: chunk.map(item => ({
          PutRequest: { Item: marshall(item, { removeUndefinedValues: true }) },
        })),
      },
    }));
  }
}

export const handler = async (event: { RequestType: string }): Promise<{ PhysicalResourceId: string }> => {
  if (event.RequestType === 'Delete' || event.RequestType === 'Update') {
    return { PhysicalResourceId: 'seed' };
  }

  const csvPath = path.join(__dirname, 'products.csv');
  const lines = fs.readFileSync(csvPath, 'utf8').split('\n').filter(Boolean);
  const headers = parseCSVLine(lines[0]);

  const items: Record<string, unknown>[] = [];
  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    if (values.length < headers.length) continue;

    const asin = values[headers.indexOf('asin')]?.trim();
    if (!asin) continue;

    const finalPrice = parseFloat(values[headers.indexOf('final_price')]?.trim().replace(/"/g, '')) || 0;
    const initialPrice = parseFloat(values[headers.indexOf('initial_price')]?.trim().replace(/"/g, '')) || finalPrice;

    let category = '';
    try {
      const cats = JSON.parse(values[headers.indexOf('categories')]?.trim());
      category = Array.isArray(cats) && cats.length > 0 ? cats[0] : '';
    } catch {}

    items.push({
      asin,
      title: values[headers.indexOf('title')]?.trim() || '',
      brand: values[headers.indexOf('brand')]?.trim() || '',
      description: values[headers.indexOf('description')]?.trim().slice(0, 1000) || '',
      final_price: finalPrice,
      initial_price: initialPrice,
      currency: values[headers.indexOf('currency')]?.trim() || 'USD',
      rating: parseFloat(values[headers.indexOf('rating')]?.trim()) || 0,
      reviews_count: parseInt(values[headers.indexOf('reviews_count')]?.trim()) || 0,
      image_url: values[headers.indexOf('image_url')]?.trim() || '',
      category,
      availability: values[headers.indexOf('availability')]?.trim() || '',
    });
  }

  await batchWrite(items);
  console.log(`Seeded ${items.length} products`);
  return { PhysicalResourceId: 'seed' };
};
