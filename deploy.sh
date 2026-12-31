#!/usr/bin/env bash
# One command to deploy everything:  ./deploy.sh
set -euo pipefail

STACK_NAME="weather-dashboard"

echo "1/4 Building React app..."
(cd frontend && npm install && npm run build)

echo "2/4 Building and deploying backend + infrastructure..."
sam build
sam deploy --stack-name "$STACK_NAME" --resolve-s3 \
  --capabilities CAPABILITY_IAM --no-confirm-changeset --no-fail-on-empty-changeset

get_output() {
  aws cloudformation describe-stacks --stack-name "$STACK_NAME" \
    --query "Stacks[0].Outputs[?OutputKey=='$1'].OutputValue" --output text
}
BUCKET=$(get_output BucketName)
DIST_ID=$(get_output DistributionId)
SITE_URL=$(get_output SiteUrl)

echo "3/4 Uploading React files to S3..."
aws s3 sync frontend/dist "s3://$BUCKET" --delete

echo "4/4 Clearing CloudFront cache..."
aws cloudfront create-invalidation --distribution-id "$DIST_ID" --paths "/*" > /dev/null

echo "Done! Open: $SITE_URL"
