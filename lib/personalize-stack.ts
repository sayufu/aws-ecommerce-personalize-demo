import * as cdk from 'aws-cdk-lib/core';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as s3deploy from 'aws-cdk-lib/aws-s3-deployment';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as personalize from 'aws-cdk-lib/aws-personalize';
import { Construct } from 'constructs';
import * as path from 'path';

export class PersonalizeStack extends cdk.Stack {
  public readonly datasetGroupArn: string;
  public readonly bucketName: string;

  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // S3 bucket for Personalize datasets
    const bucket = new s3.Bucket(this, 'PersonalizeBucket', {
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    // Upload CSVs
    new s3deploy.BucketDeployment(this, 'UploadDatasets', {
      sources: [s3deploy.Source.asset(path.join(__dirname, '../utils/personalize'))],
      destinationBucket: bucket,
      destinationKeyPrefix: 'datasets',
    });

    // Bucket policy so Personalize service can read CSVs
    bucket.addToResourcePolicy(new iam.PolicyStatement({
      principals: [new iam.ServicePrincipal('personalize.amazonaws.com')],
      actions: ['s3:GetObject', 's3:ListBucket'],
      resources: [bucket.bucketArn, `${bucket.bucketArn}/*`],
    }));

    // IAM role for Personalize to read from S3
    const personalizeRole = new iam.Role(this, 'PersonalizeRole', {
      assumedBy: new iam.ServicePrincipal('personalize.amazonaws.com'),
      inlinePolicies: {
        S3Access: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              actions: ['s3:GetObject', 's3:ListBucket'],
              resources: [bucket.bucketArn, `${bucket.bucketArn}/*`],
            }),
          ],
        }),
      },
    });

    // Dataset group
    const datasetGroup = new personalize.CfnDatasetGroup(this, 'DatasetGroup', {
      name: 'ecommerce-recommendations',
    });

    // Interactions schema
    const interactionsSchema = new personalize.CfnSchema(this, 'InteractionsSchema', {
      name: 'ecommerce-interactions-schema',
      schema: JSON.stringify({
        type: 'record',
        name: 'Interactions',
        namespace: 'com.amazonaws.personalize.schema',
        fields: [
          { name: 'USER_ID', type: 'string' },
          { name: 'ITEM_ID', type: 'string' },
          { name: 'TIMESTAMP', type: 'long' },
          { name: 'EVENT_TYPE', type: 'string' },
        ],
        version: '1.0',
      }),
    });

    // Users schema
    const usersSchema = new personalize.CfnSchema(this, 'UsersSchema', {
      name: 'ecommerce-users-schema',
      schema: JSON.stringify({
        type: 'record',
        name: 'Users',
        namespace: 'com.amazonaws.personalize.schema',
        fields: [
          { name: 'USER_ID', type: 'string' },
          { name: 'AGE', type: 'int' },
          { name: 'GENDER', type: 'string' },
        ],
        version: '1.0',
      }),
    });

    // Items schema
    const itemsSchema = new personalize.CfnSchema(this, 'ItemsSchema', {
      name: 'ecommerce-items-schema',
      schema: JSON.stringify({
        type: 'record',
        name: 'Items',
        namespace: 'com.amazonaws.personalize.schema',
        fields: [
          { name: 'ITEM_ID', type: 'string' },
          { name: 'CATEGORY', type: 'string', categorical: true },
          { name: 'PRICE', type: 'float' },
        ],
        version: '1.0',
      }),
    });

    // Datasets
    const interactionsDataset = new personalize.CfnDataset(this, 'InteractionsDataset', {
      name: 'ecommerce-interactions',
      datasetGroupArn: datasetGroup.attrDatasetGroupArn,
      datasetType: 'Interactions',
      schemaArn: interactionsSchema.attrSchemaArn,
    });

    const usersDataset = new personalize.CfnDataset(this, 'UsersDataset', {
      name: 'ecommerce-users',
      datasetGroupArn: datasetGroup.attrDatasetGroupArn,
      datasetType: 'Users',
      schemaArn: usersSchema.attrSchemaArn,
    });

    const itemsDataset = new personalize.CfnDataset(this, 'ItemsDataset', {
      name: 'ecommerce-items',
      datasetGroupArn: datasetGroup.attrDatasetGroupArn,
      datasetType: 'Items',
      schemaArn: itemsSchema.attrSchemaArn,
    });

    this.datasetGroupArn = datasetGroup.attrDatasetGroupArn;
    this.bucketName = bucket.bucketName;

    new cdk.CfnOutput(this, 'DatasetGroupArn', { value: datasetGroup.attrDatasetGroupArn });
    new cdk.CfnOutput(this, 'BucketName', { value: bucket.bucketName });
    new cdk.CfnOutput(this, 'PersonalizeRoleArn', { value: personalizeRole.roleArn });
    new cdk.CfnOutput(this, 'InteractionsDatasetArn', { value: interactionsDataset.attrDatasetArn });
    new cdk.CfnOutput(this, 'UsersDatasetArn', { value: usersDataset.attrDatasetArn });
    new cdk.CfnOutput(this, 'ItemsDatasetArn', { value: itemsDataset.attrDatasetArn });
  }
}
