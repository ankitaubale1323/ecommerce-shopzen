# ═══════════════════════════════════════════════════════════════
# ShopZen — Practice Values (terraform.tfvars)
# These override the defaults in variables.tf
# Edit these before running terraform apply
# ═══════════════════════════════════════════════════════════════

project_name = "shopzen"
environment  = "dev"
aws_region   = "us-east-1"

# ── VPC ──────────────────────────────────────────────────────────
vpc_cidr = "10.0.0.0/16"

# Using 2 AZs for practice (cheaper — only 2 NAT Gateways)
availability_zones = ["us-east-1a", "us-east-1b"]
public_subnets     = ["10.0.1.0/24", "10.0.2.0/24"]
private_subnets    = ["10.0.11.0/24", "10.0.12.0/24"]

# ── EKS ──────────────────────────────────────────────────────────
kubernetes_version      = "1.29"
endpoint_public_access  = true   # Allow kubectl from your laptop
endpoint_private_access = true

cluster_log_types = ["api", "audit", "authenticator"]

# ── Worker Node Groups ────────────────────────────────────────────
node_groups = {
  general = {
    instance_types = ["t3.medium"]
    min_size       = 1
    max_size       = 3
    desired_size   = 2
    disk_size      = 20
    capacity_type  = "ON_DEMAND"
    labels = {
      role        = "general"
      environment = "dev"
    }
    taints = []
  }
  spot = {
    instance_types = ["t3.medium", "t3.large"]
    min_size       = 0
    max_size       = 5
    desired_size   = 0
    disk_size      = 20
    capacity_type  = "SPOT"
    labels = {
      role        = "spot"
      environment = "dev"
    }
    taints = []
  }
}
