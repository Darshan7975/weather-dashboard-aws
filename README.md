# Weather Dashboard: React + Node.js on AWS

Features: city suggestions while typing, use my location, °C/°F switch, recent searches, 7-day forecast, auto refresh every 10 minutes.

API routes:
- GET /api/cities?q=Mys                      -> city suggestions
- GET /api/weather?city=Mysuru               -> weather by name
- GET /api/weather?lat=12.3&lon=76.6&name=Mysuru&country=India -> weather by coordinates

React (frontend) + Node.js Lambda (backend). Weather data comes from Open-Meteo (free, no API key).

## Run on your laptop (no AWS needed)
Needs Node.js 22+.

Terminal 1 (backend, port 3000):
    cd backend
    npm test          # optional: runs 8 tests
    npm start

Terminal 2 (frontend, port 5173):
    cd frontend
    npm install
    npm run dev

Open http://localhost:5173

## Deploy to AWS
One-time setup:
1. Create an AWS account. Set up a Budget + billing alert first (Billing > Budgets).
2. Create an IAM user (or use IAM Identity Center). Do NOT use root access keys.
3. Install AWS CLI and AWS SAM CLI. Run: aws configure
4. Pick a region near you (for India: ap-south-1, Mumbai).

Deploy (Mac/Linux/Git Bash):
    ./deploy.sh

Or step by step:
    cd frontend && npm install && npm run build && cd ..
    sam build
    sam deploy --guided
    aws s3 sync frontend/dist s3://<BucketName from the outputs> --delete
    aws cloudfront create-invalidation --distribution-id <DistributionId> --paths "/*"

Open the SiteUrl printed at the end.

## Delete everything (stops all charges)
    aws s3 rm s3://<BucketName> --recursive
    sam delete --stack-name weather-dashboard
