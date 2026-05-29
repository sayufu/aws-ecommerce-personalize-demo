#!/usr/bin/env node
// Sube products.csv a DynamoDB directamente
// Uso: node utils/seed-dynamodb.mjs [TABLE_NAME]

import { DynamoDBClient, BatchWriteItemCommand } from '@aws-sdk/client-dynamodb';
import { marshall } from '@aws-sdk/util-dynamodb';
import { createReadStream } from 'fs';
import { createInterface } from 'readline';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const TABLE_NAME = process.argv[2] || 'Products';
const REGION = 'us-east-1';
const PROFILE = 'tuxpas';

process.env.AWS_PROFILE = PROFILE;

const client = new DynamoDBClient({ region: REGION });
const csvPath = join(dirname(fileURLToPath(import.meta.url)), '../lambda/seed-products/products.csv');

function parseCSVLine(line) {
  const result = [];
  let current = '', inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { current += '"'; i++; }
      else inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) { result.push(current); current = ''; }
    else current += ch;
  }
  result.push(current);
  return result;
}

async function batchWrite(items) {
  for (let i = 0; i < items.length; i += 25) {
    const chunk = items.slice(i, i + 25);
    await client.send(new BatchWriteItemCommand({
      RequestItems: {
        [TABLE_NAME]: chunk.map(item => ({ PutRequest: { Item: marshall(item, { removeUndefinedValues: true }) } })),
      },
    }));
    process.stdout.write(`\r  ${Math.min(i + 25, items.length)}/${items.length} productos subidos...`);
  }
}

const rl = createInterface({ input: createReadStream(csvPath) });
const lines = [];
for await (const line of rl) if (line.trim()) lines.push(line);

const headers = parseCSVLine(lines[0]);
const items = [];

for (let i = 1; i < lines.length; i++) {
  const v = parseCSVLine(lines[i]);
  const asin = v[headers.indexOf('asin')]?.trim();
  if (!asin) continue;

  const finalPrice = parseFloat(v[headers.indexOf('final_price')]?.replace(/"/g, '')) || 0;
  let category = '';
  try { const cats = JSON.parse(v[headers.indexOf('categories')]); category = cats?.[0] || ''; } catch {}

  items.push({
    asin,
    title: v[headers.indexOf('title')]?.trim() || '',
    brand: v[headers.indexOf('brand')]?.trim() || '',
    description: v[headers.indexOf('description')]?.trim().slice(0, 1000) || '',
    final_price: finalPrice,
    initial_price: parseFloat(v[headers.indexOf('initial_price')]?.replace(/"/g, '')) || finalPrice,
    currency: v[headers.indexOf('currency')]?.trim() || 'USD',
    rating: parseFloat(v[headers.indexOf('rating')]?.trim()) || 0,
    reviews_count: parseInt(v[headers.indexOf('reviews_count')]?.trim()) || 0,
    image_url: v[headers.indexOf('image_url')]?.trim() || '',
    category,
    availability: v[headers.indexOf('availability')]?.trim() || '',
  });
}

console.log(`Subiendo ${items.length} productos a ${TABLE_NAME}...`);
await batchWrite(items);
console.log(`\nListo.`);
