import { DynamoDBClient, ScanCommand, GetItemCommand } from '@aws-sdk/client-dynamodb';
import { unmarshall } from '@aws-sdk/util-dynamodb';
import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';

const client = new DynamoDBClient({});
const TABLE_NAME = process.env.TABLE_NAME!;

const response = (statusCode: number, body: unknown): APIGatewayProxyResult => ({
  statusCode,
  headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
  body: JSON.stringify(body),
});

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  const id = event.pathParameters?.id;

  if (id) {
    const result = await client.send(new GetItemCommand({
      TableName: TABLE_NAME,
      Key: { asin: { S: id } },
    }));
    if (!result.Item) return response(404, { message: 'Product not found' });
    return response(200, unmarshall(result.Item));
  }

  const limit = parseInt(event.queryStringParameters?.limit ?? '20');
  const lastKey = event.queryStringParameters?.nextToken
    ? JSON.parse(Buffer.from(event.queryStringParameters.nextToken, 'base64').toString())
    : undefined;

  const result = await client.send(new ScanCommand({
    TableName: TABLE_NAME,
    Limit: limit,
    ExclusiveStartKey: lastKey,
  }));

  const nextToken = result.LastEvaluatedKey
    ? Buffer.from(JSON.stringify(result.LastEvaluatedKey)).toString('base64')
    : null;

  return response(200, {
    items: result.Items?.map(unmarshall) ?? [],
    count: result.Count,
    ...(nextToken && { nextToken }),
  });
};
