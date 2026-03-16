# ═══════════════════════════════════════════════════════════════
# ShopZen — Root Variables
# All values have defaults so you can run terraform apply
# without creating a tfvars file during practice
# ═══════════════════════════════════════════════════════════════

# ── General ─────────────────────────────────────────────────────
variable "project_name" {
  description = "Name of the project — used in all resource names"
  type        = string
  default     = "shopzen"
}

variable "environment" {
  description = "Environment name: dev, staging, production"
  type        = string
  default     = "dev"

  validation {
    condition     = contains(["dev", "staging", "production"], var.environment)
    error_message = "Environment must be dev, staging, or production."
  }
}

variable "aws_region" {
  description = "AWS region to deploy into"
  type        = string
  default     = "us-east-1"
}

# ── VPC Networking ───────────────────────────────────────────────
variable "vpc_cidr" {
  description = "CIDR block for the VPC"
  type        = string
  default     = "10.0.0.0/16"
  # This gives us 65,534 IP addresses to use
}

variable "availability_zones" {
  description = "List of AZs to deploy into — use 2 for practice (saves NAT Gateway cost)"
  type        = list(string)
  default     = ["us-east-1a", "us-east-1b"]
  # For production use 3: ["us-east-1a", "us-east-1b", "us-east-1c"]
}

variable "public_subnets" {
  description = "CIDR blocks for public subnets (one per AZ)"
  type        = list(string)
  default     = ["10.0.1.0/24", "10.0.2.0/24"]
  # Each subnet has 254 usable IP addresses
}

variable "private_subnets" {
  description = "CIDR blocks for private subnets — worker nodes go here"
  type        = list(string)
  default     = ["10.0.11.0/24", "10.0.12.0/24"]
}

# ── EKS Cluster ──────────────────────────────────────────────────
variable "kubernetes_version" {
  description = "Kubernetes version for EKS cluster"
  type        = string
  default     = "1.29"
}

variable "endpoint_private_access" {
  description = "Allow kubectl from within VPC (private)"
  type        = bool
  default     = true
}

variable "endpoint_public_access" {
  description = "Allow kubectl from outside VPC (public) — set false in production"
  type        = bool
  default     = true
  # For practice: true so you can run kubectl from your laptop
  # For production: false (only access via VPN or bastion host)
}

variable "cluster_log_types" {
  description = "EKS control plane log types to send to CloudWatch"
  type        = list(string)
  default     = ["api", "audit", "authenticator"]
  # Full list: ["api", "audit", "authenticator", "controllerManager", "scheduler"]
}

# ── Worker Node Groups ────────────────────────────────────────────
variable "node_groups" {
  description = "EKS managed node group configurations"
  type = map(object({
    instance_types = list(string)
    min_size       = number
    max_size       = number
    desired_size   = number
    disk_size      = number
    capacity_type  = string   # ON_DEMAND or SPOT
    labels         = map(string)
    taints = list(object({
      key    = string
      value  = string
      effect = string
    }))
  }))

  default = {
    # ── Practice node group (single group to save cost) ──────────
    general = {
      instance_types = ["t3.medium"]
      min_size       = 1          # For practice: 1 node minimum
      max_size       = 3          # For practice: max 3 nodes
      desired_size   = 2          # Start with 2 worker nodes
      disk_size      = 20         # 20 GB EBS per node
      capacity_type  = "ON_DEMAND"
      labels = {
        role        = "general"
        environment = "dev"
      }
      taints = []   # No taints for general node group
    }

    # ── Spot node group (cheaper burst capacity) ─────────────────
    spot = {
      instance_types = ["t3.medium", "t3.large"]
      min_size       = 0          # Can scale to zero when not needed
      max_size       = 5
      desired_size   = 0          # Start with 0 spot nodes
      disk_size      = 20
      capacity_type  = "SPOT"
      labels = {
        role        = "spot"
        environment = "dev"
      }
      taints = []
    }
  }
}

# ── ECR Repositories ─────────────────────────────────────────────
variable "ecr_repos" {
  description = "ECR repository names for ShopZen Docker images"
  type        = list(string)
  default     = ["shopzen/backend", "shopzen/frontend"]
}

# ── Tags ─────────────────────────────────────────────────────────
variable "additional_tags" {
  description = "Additional tags to apply to all resources"
  type        = map(string)
  default     = {}
}
