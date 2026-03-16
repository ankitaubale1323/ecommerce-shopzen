# ═══════════════════════════════════════════════════════════════
# ShopZen — Root Outputs
# These values are printed after terraform apply
# Use them to configure kubectl and connect to the cluster
# ═══════════════════════════════════════════════════════════════

# ── VPC Outputs ──────────────────────────────────────────────────
output "vpc_id" {
  description = "VPC ID — needed for adding more resources later"
  value       = module.vpc.vpc_id
}

output "vpc_cidr" {
  description = "VPC CIDR block"
  value       = module.vpc.vpc_cidr
}

output "public_subnet_ids" {
  description = "Public subnet IDs"
  value       = module.vpc.public_subnet_ids
}

output "private_subnet_ids" {
  description = "Private subnet IDs — worker nodes live here"
  value       = module.vpc.private_subnet_ids
}

output "nat_gateway_ips" {
  description = "NAT Gateway Elastic IPs — worker nodes use these to reach internet"
  value       = module.vpc.nat_gateway_ips
}

# ── IAM Outputs ──────────────────────────────────────────────────
output "eks_cluster_role_arn" {
  description = "IAM role ARN for EKS cluster"
  value       = module.iam.eks_cluster_role_arn
}

output "eks_node_role_arn" {
  description = "IAM role ARN for EKS worker nodes"
  value       = module.iam.eks_node_role_arn
}

output "ecr_backend_url" {
  description = "ECR URL for backend Docker image"
  value       = module.iam.ecr_backend_url
}

output "ecr_frontend_url" {
  description = "ECR URL for frontend Docker image"
  value       = module.iam.ecr_frontend_url
}

# ── EKS Outputs ──────────────────────────────────────────────────
output "cluster_name" {
  description = "EKS cluster name"
  value       = module.eks.cluster_name
}

output "cluster_endpoint" {
  description = "EKS API server endpoint"
  value       = module.eks.cluster_endpoint
}

output "cluster_version" {
  description = "Kubernetes version running on cluster"
  value       = module.eks.cluster_version
}

output "node_security_group_id" {
  description = "Security group ID attached to worker nodes"
  value       = module.eks.node_security_group_id
}

output "cluster_security_group_id" {
  description = "Security group ID for EKS cluster"
  value       = module.eks.cluster_security_group_id
}

# ── Most Important: Connect kubectl to cluster ───────────────────
output "kubeconfig_command" {
  description = "Run this command to configure kubectl after apply"
  value       = "aws eks update-kubeconfig --region ${var.aws_region} --name ${module.eks.cluster_name}"
}

output "kubectl_test_command" {
  description = "Run this to verify kubectl is working"
  value       = "kubectl get nodes"
}

# ── ECR Login Command ─────────────────────────────────────────────
output "ecr_login_command" {
  description = "Run this to login to ECR before pushing images"
  value       = "aws ecr get-login-password --region ${var.aws_region} | docker login --username AWS --password-stdin ${module.iam.ecr_backend_url}"
}

# ── Summary ───────────────────────────────────────────────────────
output "summary" {
  description = "Quick summary of what was created"
  value = <<-EOT
    ╔════════════════════════════════════════════════╗
    ║       ShopZen Infrastructure Created!          ║
    ╠════════════════════════════════════════════════╣
    ║  VPC:         ${module.vpc.vpc_id}
    ║  EKS Cluster: ${module.eks.cluster_name}
    ║  Region:      ${var.aws_region}
    ║  Environment: ${var.environment}
    ╠════════════════════════════════════════════════╣
    ║  NEXT STEPS:                                   ║
    ║  1. Run kubeconfig_command output              ║
    ║  2. Run: kubectl get nodes                     ║
    ║  3. Deploy ShopZen with Helm                   ║
    ╚════════════════════════════════════════════════╝
  EOT
}
