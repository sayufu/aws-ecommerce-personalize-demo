#!/bin/bash
# Sube products.csv a DynamoDB usando AWS CLI
# Uso: ./utils/seed-dynamodb.sh [TABLE_NAME]

set -e
TABLE=${1:-"Products"}
REGION="us-east-1"
PROFILE="tuxpas"
CSV="/Users/kaili/aws-ecommerce-personalize-demo/lambda/seed-products/products.csv"

echo "Subiendo productos a $TABLE..."

python3 - <<'PYEOF'
import csv, json, subprocess, sys

csv.field_size_limit(10**7)

TABLE = "Products"
REGION = "us-east-1"
PROFILE = "tuxpas"

with open("/Users/kaili/aws-ecommerce-personalize-demo/lambda/seed-products/products.csv") as f:
    reader = csv.DictReader(f)
    rows = list(reader)

def to_item(row):
    asin = row.get('asin','').strip()
    if not asin: return None
    try: final_price = round(float(row.get('final_price','0').strip('"')), 2)
    except: final_price = 0.0
    try: initial_price = round(float(row.get('initial_price','0').strip('"')), 2)
    except: initial_price = final_price
    try: cats = json.loads(row.get('categories','[]')); category = cats[0] if cats else ''
    except: category = ''
    try: rating = float(row.get('rating','0') or 0)
    except: rating = 0.0
    try: reviews = int(row.get('reviews_count','0') or 0)
    except: reviews = 0
    return {
        'asin': {'S': asin},
        'title': {'S': row.get('title','').strip()[:500]},
        'brand': {'S': row.get('brand','').strip()},
        'description': {'S': row.get('description','').strip()[:1000]},
        'final_price': {'N': str(final_price)},
        'initial_price': {'N': str(initial_price)},
        'currency': {'S': row.get('currency','USD').strip()},
        'rating': {'N': str(rating)},
        'reviews_count': {'N': str(reviews)},
        'image_url': {'S': row.get('image_url','').strip()},
        'category': {'S': category},
        'availability': {'S': row.get('availability','').strip()},
    }

items = [i for i in (to_item(r) for r in rows) if i]
total = 0
for i in range(0, len(items), 25):
    chunk = items[i:i+25]
    request = {TABLE: [{'PutRequest': {'Item': item}} for item in chunk]}
    subprocess.run([
        'aws', 'dynamodb', 'batch-write-item',
        '--request-items', json.dumps(request),
        '--region', REGION,
        '--profile', PROFILE,
    ], check=True, capture_output=True)
    total += len(chunk)
    print(f'\r  {total}/{len(items)} productos...', end='', flush=True)

print(f'\nListo. {total} productos subidos.')
PYEOF
