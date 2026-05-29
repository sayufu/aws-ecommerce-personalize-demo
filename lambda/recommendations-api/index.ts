import { PersonalizeRuntimeClient, GetRecommendationsCommand } from '@aws-sdk/client-personalize-runtime';
import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';

const client = new PersonalizeRuntimeClient({});

const TOP_PICKS_CAMPAIGN_ARN = process.env.TOP_PICKS_CAMPAIGN_ARN;
const USER_PERSONALIZATION_CAMPAIGN_ARN = process.env.USER_PERSONALIZATION_CAMPAIGN_ARN;
const SIMILAR_ITEMS_CAMPAIGN_ARN = process.env.SIMILAR_ITEMS_CAMPAIGN_ARN;

const response = (statusCode: number, body: unknown): APIGatewayProxyResult => ({
  statusCode,
  headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
  body: JSON.stringify(body),
});

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  const resource = event.resource;
  const params = event.pathParameters ?? {};
  const numResults = parseInt(event.queryStringParameters?.limit ?? '10');

  try {
    if (resource === '/recommendations/top-picks') {
      if (!TOP_PICKS_CAMPAIGN_ARN) return response(503, { message: 'Campaign not configured' });
      const result = await client.send(new GetRecommendationsCommand({
        campaignArn: TOP_PICKS_CAMPAIGN_ARN,
        userId: event.queryStringParameters?.userId ?? 'user_001',
        numResults,
      }));
      return response(200, { items: result.itemList });
    }

    if (resource === '/recommendations/user/{userId}') {
      if (!USER_PERSONALIZATION_CAMPAIGN_ARN) return response(503, { message: 'Campaign not configured' });
      const result = await client.send(new GetRecommendationsCommand({
        campaignArn: USER_PERSONALIZATION_CAMPAIGN_ARN,
        userId: params.userId!,
        numResults,
      }));
      return response(200, { userId: params.userId, items: result.itemList });
    }

    if (resource === '/recommendations/similar/{itemId}') {
      if (!SIMILAR_ITEMS_CAMPAIGN_ARN) return response(503, { message: 'Campaign not configured' });
      const result = await client.send(new GetRecommendationsCommand({
        campaignArn: SIMILAR_ITEMS_CAMPAIGN_ARN,
        itemId: params.itemId!,
        numResults,
      }));
      return response(200, { itemId: params.itemId, items: result.itemList });
    }

    return response(404, { message: 'Not found' });
  } catch (err: unknown) {
    console.error(err);
    return response(500, { message: err instanceof Error ? err.message : 'Internal error' });
  }
};
