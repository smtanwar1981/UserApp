# Deployment Guide: Angular SPA to ECR

This guide walks through pushing the Angular SPA Docker image to Amazon ECR.

## Prerequisites

- Docker Desktop installed and running
- AWS CLI v2 installed and configured
- The User API is deployed and reachable at the ALB endpoint

## Files Added

| File | Purpose |
|------|---------|
| `Dockerfile` | Multi-stage build: Node.js build → nginx serve |
| `.dockerignore` | Excludes node_modules, dist, IDE files from image context |
| `nginx.conf` | SPA fallback routing + gzip + cache headers |

## Step 1: Push code changes to Git

```powershell
# From the UserApp directory
git add .
git commit -m "feat(ui): add angular SPA with docker support"
git push origin main
```

## Step 2: Build the Docker image locally

```powershell
docker build -t user-app:latest .
```

## Step 3: Authenticate Docker to ECR

Replace `<aws-account-id>` with your AWS account ID and `<region>` with your region (e.g., `us-east-1`):

```powershell
# Get ECR login password and authenticate Docker
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <aws-account-id>.dkr.ecr.us-east-1.amazonaws.com
```

## Step 4: Tag the image for ECR

The ECR repository name is `userapi` (from `variables.tf` → `ecr_repository_name`):

```powershell
# Replace <aws-account-id> with your actual AWS account ID
docker tag user-app:latest <aws-account-id>.dkr.ecr.us-east-1.amazonaws.com/userapi:latest
```

You can also tag with a version:

```powershell
docker tag user-app:latest <aws-account-id>.dkr.ecr.us-east-1.amazonaws.com/userapi:v1.0.0
```

## Step 5: Push the image to ECR

```powershell
# Push latest
docker push <aws-account-id>.dkr.ecr.us-east-1.amazonaws.com/userapi:latest

# Push versioned tag (if you created one)
docker push <aws-account-id>.dkr.ecr.us-east-1.amazonaws.com/userapi:v1.0.0
```

## Step 6: Update the ECS service (if running via ECS)

If the User API ECS service needs to reference this image, update the task definition image URI and deploy:

```powershell
# Force new deployment of the ECS service
aws ecs update-service --cluster userapi-dev --service userapi-api --force-new-deployment --region us-east-1
```

## Verification

After the image is pushed and the service is updated, verify the SPA is reachable:

```powershell
# Through the ALB
curl http://userapi-alb-98652f6c2faf488c.elb.localhost.floci.io

# Should return the Angular index.html
```

## Local Testing (optional)

Before pushing to ECR, test the image locally:

```powershell
docker run -d -p 8080:80 --name user-app user-app:latest
curl http://localhost:8080
docker stop user-app && docker rm user-app
```