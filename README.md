# AWS Ecommerce Personalize Demo

Demo de e-commerce con recomendaciones personalizadas usando AWS Personalize, CDK, Cognito y React.

## Requisitos

- Node.js 18+
- AWS CLI configurado con perfil `tuxpas`
- CDK CLI: `npm install -g aws-cdk`

---

## 1. Instalar dependencias

```bash
npm install
cd frontend && npm install && cd ..
```

---

## 2. Desplegar los stacks

```bash
# Compilar CDK
npm run build

# Desplegar en orden
npx cdk deploy Personalize-Demo-DatabaseStack --profile tuxpas
npx cdk deploy Personalize-Demo-AuthStack --profile tuxpas
npx cdk deploy Personalize-Demo-ApiStack --profile tuxpas
npx cdk deploy Personalize-Demo-PersonalizeStack --profile tuxpas
```

### Outputs importantes

Después del deploy de cada stack, guarda estos valores:

| Stack | Output | Variable |
|---|---|---|
| AuthStack | `UserPoolId` | `VITE_USER_POOL_ID` |
| AuthStack | `UserPoolClientId` | `VITE_USER_POOL_CLIENT_ID` |
| ApiStack | `ApiUrl` | `VITE_API_URL` |

---

## 3. Subir productos a DynamoDB

```bash
./utils/seed-dynamodb.sh
```

---

## 4. Importar usuarios a Cognito

```bash
./utils/import-cognito-users.sh
```

Crea 30 usuarios (`user1@demo.com` ... `user30@demo.com`) con contraseña `User1234!`.

---

## 5. Desplegar el frontend

Crea el archivo `frontend/.env`:

```env
VITE_USER_POOL_ID=<UserPoolId>
VITE_USER_POOL_CLIENT_ID=<UserPoolClientId>
VITE_API_URL=<ApiUrl>
```

Luego compila y despliega:

```bash
cd frontend && npm run build && cd ..
npx cdk deploy Personalize-Demo-FrontendStack --profile tuxpas
```

---

## 6. Activar AWS Personalize

### 6.1 Importar datasets

En la consola de AWS → Personalize → Dataset groups → `ecommerce-recommendations`:

Para cada dataset (Interactions, Users, Items):
1. Entrar al dataset → **Import data**
2. Seleccionar el CSV correspondiente del bucket S3 (output `BucketName` del PersonalizeStack)
3. Seleccionar el IAM role (output `PersonalizeRoleArn`)

| Dataset | Archivo S3 |
|---|---|
| Interactions | `datasets/interactions.csv` |
| Users | `datasets/users.csv` |
| Items | `datasets/items.csv` |

### 6.2 Crear solutions

Personalize → Dataset groups → `ecommerce-recommendations` → **Solutions** → Create solution:

| Nombre | Recipe |
|---|---|
| `popularity-count` | `aws-popularity-count` |
| `user-personalization` | `aws-user-personalization` |
| `similar-items` | `aws-similar-items` |

El entrenamiento tarda ~30-60 minutos por solution.

> 💰 **Costo puntual:** Cada entrenamiento cobra por horas de cómputo (~$0.24/hora por training job). Las 3 solutions juntas cuestan aproximadamente $5–15 en total según el tamaño del dataset. Este costo se genera una sola vez por entrenamiento.

### 6.3 Crear campaigns

> ⚠️ **Costo recurrente:** Las campaigns cobran por TPS provisionado **24/7 aunque no reciban tráfico**. Con `min-provisioned-tps 1`, cada campaign cuesta ~$0.20/hora (~$145/mes). Las 3 campaigns juntas suman ~$430/mes. **Elimínalas cuando no uses el demo** y recréalas cuando las necesites (sin reentrenar):
> ```bash
> aws personalize delete-campaign --campaign-arn <arn> --profile tuxpas --region us-east-1
> ```

Personalize → **Campaigns** → Create campaign (una por cada solution version entrenada):

| Campaign | Solution |
|---|---|
| `top-picks-campaign` | `popularity-count` |
| `user-personalization-campaign` | `user-personalization` |
| `similar-items-campaign` | `similar-items` |

### 6.4 Actualizar el Lambda con los ARNs

Una vez creadas las campaigns, actualiza las variables de entorno del Lambda de recomendaciones:

```bash
aws lambda update-function-configuration \
  --function-name <nombre-del-RecommendationsApiFn> \
  --environment "Variables={
    TOP_PICKS_CAMPAIGN_ARN=arn:aws:personalize:us-east-1:...,
    USER_PERSONALIZATION_CAMPAIGN_ARN=arn:aws:personalize:us-east-1:...,
    SIMILAR_ITEMS_CAMPAIGN_ARN=arn:aws:personalize:us-east-1:...
  }" \
  --region us-east-1 \
  --profile tuxpas
```

El nombre del Lambda se puede ver en la consola de Lambda o en los outputs del `ApiStack`.

---

## Endpoints disponibles

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/products` | Catálogo paginado (`?limit=8&nextToken=...`) |
| GET | `/products/{asin}` | Detalle de producto |
| GET | `/recommendations/top-picks` | Productos populares |
| GET | `/recommendations/user/{userId}` | Recomendados para el usuario |
| GET | `/recommendations/similar/{itemId}` | Usuarios también vieron |
