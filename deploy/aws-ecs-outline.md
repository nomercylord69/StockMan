# AWS deployment outline (next phase)

The repository is container-ready for a first deployment, but a public AWS rollout should be done deliberately rather than exposing the local Compose defaults.

## Recommended first target

- Amazon ECR: private image repositories for `stockman-api` and `stockman-web`.
- Amazon ECS on Fargate: separate API and web services (or a single web task with the API internal).
- Amazon RDS for PostgreSQL: private subnet, automated backups, encryption at rest and no public accessibility.
- Application Load Balancer: HTTPS listener with an ACM certificate; route `/api/*` to the API service and `/` to the web service, or keep the Nginx reverse proxy as the single public service.
- AWS Secrets Manager or SSM Parameter Store: database password, JWT secret and initial admin password.
- CloudWatch Logs and Container Insights for operational visibility.

## Deployment sequence

1. Create a VPC with public subnets for the ALB and private subnets for ECS tasks and RDS.
2. Create an RDS PostgreSQL database and a security group that accepts traffic only from the API task security group.
3. Create ECR repositories and build/push immutable image tags from CI.
4. Create task definitions with secrets injected from Secrets Manager; do not place secrets in task-definition plaintext or GitHub files.
5. Run the API task with `SPRING_PROFILES_ACTIVE=prod`, `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, CORS and admin bootstrap values supplied as secrets/environment.
6. Confirm Flyway migrations complete and the API readiness health check succeeds.
7. Deploy the web container behind the ALB and verify `/`, `/api/auth/login` and protected endpoints over HTTPS.
8. Turn on RDS backups, ALB access logs, CloudWatch alarms and a documented rollback procedure.

## Not done by the current bundle

The workflow currently runs tests and builds the frontend; it does not push images or deploy to AWS. Add OIDC-based GitHub Actions authentication to AWS, ECR push, ECS task-definition rendering and service rollout after the local Compose stack has been tested. Avoid long-lived AWS access keys in GitHub secrets.
