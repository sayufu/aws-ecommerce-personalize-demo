#!/usr/bin/env node
import 'dotenv/config';
import * as cdk from 'aws-cdk-lib/core';
import { DatabaseStack } from '../lib/database-stack';
import { ApiStack } from '../lib/api-stack';
import { AuthStack } from '../lib/auth-stack';
import { FrontendStack } from '../lib/frontend-stack';
import { PersonalizeStack } from '../lib/personalize-stack';

const app = new cdk.App();

cdk.Tags.of(app).add('Project', 'Personalize-Demo');
cdk.Tags.of(app).add('Environment', 'dev');

const dbStack = new DatabaseStack(app, 'Personalize-Demo-DatabaseStack');

new ApiStack(app, 'Personalize-Demo-ApiStack', {
  table: dbStack.table,
});

new AuthStack(app, 'Personalize-Demo-AuthStack');
new FrontendStack(app, 'Personalize-Demo-FrontendStack');
new PersonalizeStack(app, 'Personalize-Demo-PersonalizeStack');
