import * as cdk from 'aws-cdk-lib/core';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';
import * as path from 'path';
import { Construct } from 'constructs';

interface ApiStackProps extends cdk.StackProps {
  table: dynamodb.Table;
}

export class ApiStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: ApiStackProps) {
    super(scope, id, props);

    const bundling = { externalModules: ['@aws-sdk/*'] };

    const productsFn = new NodejsFunction(this, 'ProductsApiFn', {
      entry: path.join(__dirname, '../lambda/products-api/index.ts'),
      handler: 'handler',
      runtime: lambda.Runtime.NODEJS_22_X,
      timeout: cdk.Duration.seconds(10),
      environment: { TABLE_NAME: props.table.tableName },
      bundling,
    });

    props.table.grantReadData(productsFn);

    const recommendationsFn = new NodejsFunction(this, 'RecommendationsApiFn', {
      entry: path.join(__dirname, '../lambda/recommendations-api/index.ts'),
      handler: 'handler',
      runtime: lambda.Runtime.NODEJS_22_X,
      timeout: cdk.Duration.seconds(10),
      environment: {
        TOP_PICKS_CAMPAIGN_ARN: process.env.TOP_PICKS_CAMPAIGN_ARN ?? '',
        USER_PERSONALIZATION_CAMPAIGN_ARN: process.env.USER_PERSONALIZATION_CAMPAIGN_ARN ?? '',
        SIMILAR_ITEMS_CAMPAIGN_ARN: process.env.SIMILAR_ITEMS_CAMPAIGN_ARN ?? '',
      },
      bundling: { externalModules: ['@aws-sdk/*', '@aws-sdk/client-personalize-runtime'] },
    });

    recommendationsFn.addToRolePolicy(new iam.PolicyStatement({
      actions: ['personalize:GetRecommendations', 'personalize:GetPersonalizedRanking'],
      resources: ['*'],
    }));

    const api = new apigateway.RestApi(this, 'ProductsApi', {
      restApiName: 'products-api',
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: ['GET'],
      },
    });

    const productsInt = new apigateway.LambdaIntegration(productsFn);
    const recommendationsInt = new apigateway.LambdaIntegration(recommendationsFn);

    const products = api.root.addResource('products');
    products.addMethod('GET', productsInt);
    products.addResource('{id}').addMethod('GET', productsInt);

    const recommendations = api.root.addResource('recommendations');
    recommendations.addResource('top-picks').addMethod('GET', recommendationsInt);
    recommendations.addResource('user').addResource('{userId}').addMethod('GET', recommendationsInt);
    recommendations.addResource('similar').addResource('{itemId}').addMethod('GET', recommendationsInt);

    new cdk.CfnOutput(this, 'ApiUrl', { value: api.url, description: 'API base URL' });
  }
}
