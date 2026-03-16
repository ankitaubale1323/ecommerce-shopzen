# 🚀 ShopZen — Production DevOps Guide

Complete guide to deploy ShopZen on AWS EKS using Terraform, Helm, and GitHub Actions.

---

## 📐 Architecture Overview

```
GitHub Push (main)
      │
      ▼
GitHub Actions CI/CD
      │
      ├─── Test Backend + Frontend
      │
      ├─── Build Docker Images
      │         ├── shopzen-backend → Docker Hub
      │         └── shopzen-frontend → Docker Hub
      │
      └─── Deploy to AWS EKS
                │
                └── Helm Chart
                      ├── Backend Deployment (2 pods)
                      ├── Frontend Deployment (2 pods)
                      ├── HPA (auto-scaling)
                      └── Ingress (SSL via cert-manager)

AWS Infrastructure (Terraform)
├── VPC (3 AZs, public + private subnets)
├── EKS Cluster (v1.29)
│   └── Node Group (t3.medium, 2-5 nodes)
├── DocumentDB (MongoDB compatible, 2 instances)
├── ECR (Container Registry)
└── Secrets Manager (credentials)
```

---

## 🛠️ Prerequisites

Install these tools:

```bash
# AWS CLI
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip && sudo ./aws/install
aws --version

# Terraform
wget https://releases.hashicorp.com/terraform/1.6.0/terraform_1.6.0_linux_amd64.zip
unzip terraform_1.6.0_linux_amd64.zip && sudo mv terraform /usr/local/bin/
terraform --version

# kubectl
curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
sudo install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl
kubectl version --client

# Helm
curl https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash
helm version

# Docker
sudo apt-get install docker.io -y
docker --version
```

---

## 📋 Step-by-Step Deployment

### STEP 1 — Configure AWS CLI

```bash
aws configure
# AWS Access Key ID: YOUR_ACCESS_KEY
# AWS Secret Access Key: YOUR_SECRET_KEY
# Default region: ap-south-1
# Default output format: json
```

### STEP 2 — Create S3 Backend for Terraform State

```bash
# Create S3 bucket for state
aws s3 mb s3://shopzen-terraform-state --region ap-south-1

# Enable versioning
aws s3api put-bucket-versioning \
  --bucket shopzen-terraform-state \
  --versioning-configuration Status=Enabled

# Create DynamoDB table for state locking
aws dynamodb create-table \
  --table-name shopzen-terraform-locks \
  --attribute-definitions AttributeName=LockID,AttributeType=S \
  --key-schema AttributeName=LockID,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --region ap-south-1
```

### STEP 3 — Configure Terraform Variables

```bash
cd terraform
cp terraform.tfvars.example terraform.tfvars

# Edit terraform.tfvars with your values:
nano terraform.tfvars
```

Fill in:
```hcl
docker_hub_username   = "your-dockerhub-username"
docdb_master_password = "YourStrongPassword123!"
jwt_secret            = "your-long-jwt-secret-key"
```

### STEP 4 — Deploy Infrastructure with Terraform

```bash
cd terraform

# Initialize
terraform init

# Preview changes
terraform plan

# Deploy (takes ~15-20 minutes)
terraform apply

# Save the outputs
terraform output
```

**Important outputs to save:**
- `eks_cluster_name`
- `ecr_backend_url`
- `ecr_frontend_url`
- `docdb_endpoint`

### STEP 5 — Connect kubectl to EKS

```bash
aws eks update-kubeconfig \
  --region ap-south-1 \
  --name shopzen-prod

# Verify connection
kubectl get nodes
kubectl get namespaces
```

### STEP 6 — Build & Push Docker Images Manually (First Time)

```bash
# Login to Docker Hub
docker login

# Build Backend
cd backend
docker build -t yourusername/shopzen-backend:v1.0.0 \
  -f ../docker/backend/Dockerfile .
docker push yourusername/shopzen-backend:v1.0.0
docker tag yourusername/shopzen-backend:v1.0.0 yourusername/shopzen-backend:latest
docker push yourusername/shopzen-backend:latest

# Build Frontend
cd ../frontend
docker build -t yourusername/shopzen-frontend:v1.0.0 \
  -f ../docker/frontend/Dockerfile \
  --build-arg VITE_API_URL=https://shopzen.yourdomain.com/api .
docker push yourusername/shopzen-frontend:v1.0.0
docker push yourusername/shopzen-frontend:latest
```

### STEP 7 — Deploy with Helm

```bash
# Get DocumentDB connection string from Secrets Manager
DOCDB_SECRET=$(aws secretsmanager get-secret-value \
  --secret-id shopzen/prod/docdb-credentials \
  --query SecretString --output text)

MONGODB_URI=$(echo $DOCDB_SECRET | python3 -c "import sys,json; d=json.load(sys.stdin); print(d['connection_string'])")

# Create namespace
kubectl create namespace shopzen

# Deploy with Helm
helm upgrade --install shopzen ./helm/shopzen \
  --namespace shopzen \
  --set backend.image.repository=yourusername/shopzen-backend \
  --set backend.image.tag=v1.0.0 \
  --set frontend.image.repository=yourusername/shopzen-frontend \
  --set frontend.image.tag=v1.0.0 \
  --set secrets.mongodbUri="$MONGODB_URI" \
  --set secrets.jwtSecret="your-jwt-secret" \
  --set ingress.host=shopzen.yourdomain.com \
  --wait

# Verify deployment
kubectl get all -n shopzen
```

### STEP 8 — Configure GitHub Actions Secrets

Go to your GitHub repo → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**

Add these secrets:
```
DOCKER_HUB_USERNAME    = your-dockerhub-username
DOCKER_HUB_TOKEN       = your-dockerhub-access-token
AWS_ACCESS_KEY_ID      = your-aws-access-key
AWS_SECRET_ACCESS_KEY  = your-aws-secret-key
MONGODB_URI            = mongodb://user:pass@docdb-endpoint:27017/ecommercezen?retryWrites=false
JWT_SECRET             = your-jwt-secret
APP_DOMAIN             = shopzen.yourdomain.com
DOCDB_PASSWORD         = your-docdb-password
```

### STEP 9 — Set Up DNS

```bash
# Get Load Balancer URL
kubectl get svc -n ingress-nginx
# Look for EXTERNAL-IP of ingress-nginx-controller

# Add DNS record:
# Type: CNAME
# Name: shopzen
# Value: <EXTERNAL-IP from above>
```

### STEP 10 — From now on, just push to main!

```bash
git add .
git commit -m "feat: your changes"
git push origin main

# GitHub Actions will automatically:
# 1. Run tests
# 2. Build Docker images
# 3. Push to Docker Hub
# 4. Deploy to EKS with Helm
```

---

## 🔍 Useful Commands

```bash
# Check pods
kubectl get pods -n shopzen

# Check logs
kubectl logs -f deployment/shopzen-backend -n shopzen
kubectl logs -f deployment/shopzen-frontend -n shopzen

# Scale manually
kubectl scale deployment shopzen-backend --replicas=3 -n shopzen

# Check HPA (auto-scaling)
kubectl get hpa -n shopzen

# Rollback Helm release
helm rollback shopzen -n shopzen

# Check Helm releases
helm list -n shopzen

# Describe ingress
kubectl describe ingress -n shopzen

# Port forward for debugging
kubectl port-forward svc/shopzen-backend 5000:5000 -n shopzen
```

---

## 💰 Cost Estimate (ap-south-1 / Mumbai)

| Resource | Spec | Cost/Month |
|----------|------|-----------|
| EKS Cluster | Control plane | ~$72 |
| EC2 Nodes | 2x t3.medium | ~$60 |
| DocumentDB | 2x db.t3.medium | ~$120 |
| NAT Gateways | 3x | ~$100 |
| Load Balancer | NLB | ~$20 |
| **Total** | | **~$372/month** |

> **Save money**: Use `t3.small` nodes and 1 DocumentDB instance for dev/staging (~$200/month)

---

## 🧹 Destroy Everything

```bash
# Remove Helm release first
helm uninstall shopzen -n shopzen

# Destroy Terraform infrastructure
cd terraform
terraform destroy
```

---

## 📁 File Structure

```
shopzen-devops/
├── .github/
│   └── workflows/
│       ├── ci-cd.yml          # Main CI/CD pipeline
│       └── terraform.yml      # Infrastructure pipeline
├── docker/
│   ├── backend/
│   │   └── Dockerfile         # Node.js production image
│   └── frontend/
│       ├── Dockerfile         # React + Nginx image
│       └── nginx.conf         # Nginx configuration
├── helm/
│   └── shopzen/
│       ├── Chart.yaml
│       ├── values.yaml        # All configurable values
│       └── templates/
│           ├── backend.yaml   # Deployment + Service + HPA
│           ├── frontend.yaml  # Deployment + Service + HPA
│           ├── ingress.yaml   # Ingress + SSL
│           └── secrets.yaml   # Kubernetes secrets
├── terraform/
│   ├── main.tf                # Providers + backend
│   ├── variables.tf           # All variables
│   ├── infrastructure.tf      # Module orchestration
│   ├── outputs.tf             # Output values
│   ├── terraform.tfvars.example
│   └── modules/
│       ├── vpc/               # VPC, subnets, NAT
│       ├── eks/               # EKS cluster + nodegroup
│       └── documentdb/        # MongoDB-compatible DB
└── docker-compose.yml         # Local production testing
```
