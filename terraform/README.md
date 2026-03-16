# 🏗️ ShopZen — Terraform Practice Guide
# Complete EKS infrastructure: VPC + IAM + Worker Nodes

## 📁 File Structure

```
shopzen-terraform/
├── main.tf               # Root — calls all 3 modules
├── variables.tf          # All input variables with defaults
├── outputs.tf            # Printed after terraform apply
├── terraform.tfvars      # Your actual values (edit this)
│
└── modules/
    ├── vpc/
    │   ├── main.tf       # VPC, subnets, IGW, NAT, route tables
    │   ├── variables.tf
    │   └── outputs.tf
    │
    ├── iam/
    │   ├── main.tf       # IAM roles, policies, ECR repos
    │   ├── variables.tf
    │   └── outputs.tf
    │
    └── eks/
        ├── main.tf       # EKS cluster, node groups, addons
        ├── variables.tf
        └── outputs.tf
```

---

## ✅ Prerequisites

### 1. Install required tools
```bash
# Install Terraform
# Windows (chocolatey):
choco install terraform

# Mac:
brew install terraform

# Verify
terraform --version   # Should show >= 1.6.0
```

```bash
# Install AWS CLI
# Windows: download from https://aws.amazon.com/cli/
# Mac:
brew install awscli

aws --version   # Should show >= 2.0
```

```bash
# Install kubectl
# Windows:
choco install kubernetes-cli

# Mac:
brew install kubectl

kubectl version --client
```

### 2. Configure AWS credentials
```bash
aws configure

# Enter when prompted:
# AWS Access Key ID:     [your access key]
# AWS Secret Access Key: [your secret key]
# Default region:        us-east-1
# Default output format: json

# Verify it works:
aws sts get-caller-identity
# Should show your Account ID and ARN
```

---

## 🚀 Step-by-Step Deployment

### Step 1 — Edit your values
```bash
# Open terraform.tfvars and update if needed:
# - aws_region     (default: us-east-1)
# - project_name   (default: shopzen)
# - environment    (default: dev)
```

### Step 2 — Initialize Terraform
```bash
cd shopzen-terraform
terraform init

# This downloads:
# - AWS provider plugin
# - Kubernetes provider plugin
# - Helm provider plugin
```

### Step 3 — Preview what will be created
```bash
terraform plan

# Read through the output carefully!
# It shows EVERY resource that will be created.
# Look for: + create  = new resource
#           ~ update  = existing resource changes
#           - destroy = resource will be deleted
```

### Step 4 — Create the infrastructure
```bash
terraform apply

# Type 'yes' when prompted
# ⏱️  This takes 15-20 minutes (EKS cluster creation is slow)
# Don't close the terminal!
```

### Step 5 — Connect kubectl to cluster
```bash
# Run the command shown in terraform output:
aws eks update-kubeconfig --region us-east-1 --name shopzen-dev

# Verify nodes are running:
kubectl get nodes

# Should show something like:
# NAME                          STATUS   ROLES    AGE   VERSION
# ip-10-0-11-45.ec2.internal    Ready    <none>   2m    v1.29.x
# ip-10-0-12-67.ec2.internal    Ready    <none>   2m    v1.29.x
```

### Step 6 — Deploy ShopZen with Helm
```bash
# Install Nginx Ingress
helm repo add ingress-nginx https://kubernetes.github.io/ingress-nginx
helm install ingress-nginx ingress-nginx/ingress-nginx \
  --namespace ingress-nginx --create-namespace

# Install cert-manager
helm repo add jetstack https://charts.jetstack.io
helm install cert-manager jetstack/cert-manager \
  --namespace cert-manager --create-namespace \
  --set installCRDs=true

# Deploy ShopZen
helm install shopzen ./helm/shopzen \
  --namespace shopzen --create-namespace \
  --set backend.image.repository=YOUR_DOCKERHUB/shopzen-backend \
  --set frontend.image.repository=YOUR_DOCKERHUB/shopzen-frontend \
  --set secrets.jwtSecret="your-secret-key" \
  --set mongodb.auth.rootPassword="your-mongo-password" \
  --set ingress.host="shopzen.yourdomain.com"
```

---

## 💡 What Each File Creates

### VPC Module (modules/vpc/main.tf)
| Resource | Count | Purpose |
|----------|-------|---------|
| aws_vpc | 1 | Your private network |
| aws_subnet (public) | 2 | For load balancers |
| aws_subnet (private) | 2 | For worker nodes |
| aws_internet_gateway | 1 | Internet access for public subnets |
| aws_nat_gateway | 2 | Outbound internet for private subnets |
| aws_eip | 2 | Static IPs for NAT gateways |
| aws_route_table | 3 | Traffic routing rules |
| aws_flow_log | 1 | Network traffic logging |

### IAM Module (modules/iam/main.tf)
| Resource | Purpose |
|----------|---------|
| aws_iam_role (cluster) | Identity for EKS control plane |
| aws_iam_role (node) | Identity for worker nodes |
| AmazonEKSClusterPolicy | EKS can manage AWS resources |
| AmazonEKSVPCResourceController | EKS can manage VPC resources |
| AmazonEKSWorkerNodePolicy | Nodes can join cluster |
| AmazonEKS_CNI_Policy | Pod networking |
| AmazonEC2ContainerRegistryReadOnly | Pull Docker images |
| AmazonSSMManagedInstanceCore | SSH-free node access |
| CloudWatchAgentServerPolicy | Send logs/metrics |
| Custom policy | EBS volumes, autoscaler, ECR push |
| aws_iam_instance_profile | Attaches role to EC2 |
| aws_ecr_repository (×2) | Private Docker registries |

### EKS Module (modules/eks/main.tf)
| Resource | Purpose |
|----------|---------|
| aws_security_group (cluster) | Firewall for control plane |
| aws_security_group (nodes) | Firewall for worker nodes |
| aws_eks_cluster | Kubernetes control plane |
| aws_eks_node_group (general) | ON_DEMAND worker nodes |
| aws_eks_node_group (spot) | SPOT worker nodes (cheaper) |
| aws_eks_addon (coredns) | DNS inside cluster |
| aws_eks_addon (kube-proxy) | Network routing |
| aws_eks_addon (vpc-cni) | Pod IP addressing |
| aws_eks_addon (ebs-csi) | Persistent storage |
| kubernetes_config_map (aws-auth) | Node authentication |

---

## 💰 Practice Cost Estimate

| Resource | Cost/Hour | Cost/Day |
|----------|-----------|----------|
| EKS Cluster | $0.10 | $2.40 |
| 2x t3.medium (ON_DEMAND) | $0.083 | $2.00 |
| 2x NAT Gateway | $0.09 | $2.16 |
| EBS volumes | ~$0.01 | ~$0.24 |
| **Total** | **~$0.28/hr** | **~$6.80/day** |

### 💡 Save money during practice:
```bash
# When done for the day — DESTROY everything:
terraform destroy

# Recreate next time you practice:
terraform apply
```

---

## 🔍 Useful Commands After Deployment

```bash
# View all nodes and their status
kubectl get nodes -o wide

# View all pods across all namespaces
kubectl get pods -A

# View cluster info
kubectl cluster-info

# View node details (CPU, memory, pods)
kubectl describe node <node-name>

# View EKS cluster in AWS console
aws eks describe-cluster --name shopzen-dev --region us-east-1

# Check which AMI worker nodes are using
terraform output -json | jq '.eks_ami_id'

# View Terraform state (all created resources)
terraform state list

# View details of a specific resource
terraform state show module.eks.aws_eks_cluster.main
```

---

## ❗ Destroy When Done Practicing

```bash
# THIS DELETES EVERYTHING — saves money when not practicing
terraform destroy

# Type 'yes' when prompted
# Takes ~10 minutes
```

---

## 🎓 What You Learn From This

By running this Terraform you understand:
- How AWS networking works (VPC, subnets, routing)
- Why IAM roles exist (identity + permissions for every service)
- How EKS creates and manages Kubernetes clusters
- How worker nodes authenticate and join the cluster
- How node groups auto-scale EC2 instances
- How security groups control traffic between components
- How EKS addons extend Kubernetes functionality
