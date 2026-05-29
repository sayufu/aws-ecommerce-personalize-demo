#!/bin/bash
set -e

USER_POOL_ID=${1:-"us-east-1_rkfQtKvT1"}
REGION="us-east-1"
PROFILE="tuxpas"

echo "Importando usuarios a $USER_POOL_ID..."

for i in $(seq 1 30); do
  EMAIL="user${i}@demo.com"
  USERNAME="$EMAIL"
  PASSWORD="User1234!"

  aws cognito-idp admin-create-user \
    --user-pool-id "$USER_POOL_ID" \
    --username "$USERNAME" \
    --user-attributes Name=email,Value="$EMAIL" Name=email_verified,Value=true \
    --message-action SUPPRESS \
    --region "$REGION" \
    --profile "$PROFILE"

  aws cognito-idp admin-set-user-password \
    --user-pool-id "$USER_POOL_ID" \
    --username "$USERNAME" \
    --password "$PASSWORD" \
    --permanent \
    --region "$REGION" \
    --profile "$PROFILE"

  echo "  ✓ $USERNAME ($EMAIL)"
done

echo "Listo. 30 usuarios con contraseña: User1234!"
