# ═══════════════════════════════════════════════════════════════
# ShopZen — Root Terraform Configuration
# Practice file: Creates VPC + IAM + EKS + Worker Nodes on AWS
# ═══════════════════════════════════════════════════════════════

terraform {
  required_version = ">= 1.6.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 2.24"
    }
    helm = {
      source  = "hashicorp/helm"
      version = "~> 2.12"
    }
    tls = {
      source  = "hashicorp/tls"
      version = "~> 4.0"
    }
  }

  # ── For practice: use local state (no S3 needed)
  # For production: uncomment below and create S3 bucket first
  # backend "s3" {
  #   bucket         = "shopzen-terraform-state"
  #   key            = "dev/terraform.tfstate"
  #   region         = "us-east-1"
  #   encrypt        = true
  #   dynamodb_table = "shopzen-terraform-locks"
  # }
}

# ── AWS Provider ────────────────────────────────────────────────
provider "aws" {
  region = var.aws_region

  # These tags are added to EVERY resource automatically
  default_tags {
    tags = {
      Project     = var.project_name
      Environment = var.environment
      ManagedBy   = "Terraform"
      Owner       = "ShopZen-Practice"
    }
  }
}

# ── Kubernetes Provider (uses EKS cluster output) ───────────────
provider "kubernetes" {
  host                   = module.eks.cluster_endpoint
  cluster_ca_certificate = base64decode(module.eks.cluster_ca_certificate)
  token                  = module.eks.cluster_token
}

# ── Helm Provider (uses EKS cluster output) ────────────────────
provider "helm" {
  kubernetes {
    host                   = module.eks.cluster_endpoint
    cluster_ca_certificate = base64decode(module.eks.cluster_ca_certificate)
    token                  = module.eks.cluster_token
  }
}

# ═══════════════════════════════════════════════════════════════
# MODULE CALLS — Order matters:
#   1. VPC first (networking foundation)
#   2. IAM second (roles and policies)
#   3. EKS last (needs VPC + IAM outputs)
# ═══════════════════════════════════════════════════════════════

# ── Module 1: VPC ───────────────────────────────────────────────
module "vpc" {
  source = "./modules/vpc"

  project_name       = var.project_name
  environment        = var.environment
  aws_region         = var.aws_region
  vpc_cidr           = var.vpc_cidr
  availability_zones = var.availability_zones
  public_subnets     = var.public_subnets
  private_subnets    = var.private_subnets
}

# ── Module 2: IAM ───────────────────────────────────────────────
module "iam" {
  source = "./modules/iam"

  project_name = var.project_name
  environment  = var.environment
  aws_region   = var.aws_region
  aws_account_id = data.aws_caller_identity.current.account_id
}

# ── Module 3: EKS ───────────────────────────────────────────────
module "eks" {
  source = "./modules/eks"

  project_name            = var.project_name
  environment             = var.environment
  aws_region              = var.aws_region
  vpc_id                  = module.vpc.vpc_id
  private_subnet_ids      = module.vpc.private_subnet_ids
  public_subnet_ids       = module.vpc.public_subnet_ids
  eks_cluster_role_arn    = module.iam.eks_cluster_role_arn
  eks_node_role_arn       = module.iam.eks_node_role_arn
  kubernetes_version      = var.kubernetes_version
  node_groups             = var.node_groups
  cluster_log_types       = var.cluster_log_types
  endpoint_private_access = var.endpoint_private_access
  endpoint_public_access  = var.endpoint_public_access

  depends_on = [module.vpc, module.iam]
}

# ── Data Sources ────────────────────────────────────────────────
# Get current AWS account info (used in IAM policies)
data "aws_caller_identity" "current" {}

# Get current AWS region
data "aws_region" "current" {}
