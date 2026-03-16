# ── EKS Module Outputs ────────────────────────────────────────────

output "cluster_name" {
  description = "EKS cluster name — use in aws eks update-kubeconfig"
  value       = aws_eks_cluster.main.name
}

output "cluster_endpoint" {
  description = "EKS API server endpoint — used by kubectl"
  value       = aws_eks_cluster.main.endpoint
}

output "cluster_ca_certificate" {
  description = "Base64 encoded cluster CA certificate"
  value       = aws_eks_cluster.main.certificate_authority[0].data
}

output "cluster_token" {
  description = "Auth token for kubernetes provider"
  value       = data.aws_eks_cluster_auth.main.token
  sensitive   = true
}

output "cluster_version" {
  description = "Kubernetes version of the cluster"
  value       = aws_eks_cluster.main.version
}

output "cluster_oidc_issuer_url" {
  description = "OIDC issuer URL — needed for IAM roles for service accounts"
  value       = aws_eks_cluster.main.identity[0].oidc[0].issuer
}

output "node_security_group_id" {
  description = "Security group ID for worker nodes"
  value       = aws_security_group.nodes.id
}

output "cluster_security_group_id" {
  description = "Security group ID for EKS cluster"
  value       = aws_security_group.cluster.id
}

output "node_group_names" {
  description = "Names of all node groups created"
  value       = { for k, v in aws_eks_node_group.main : k => v.node_group_name }
}

output "node_group_arns" {
  description = "ARNs of all node groups"
  value       = { for k, v in aws_eks_node_group.main : k => v.arn }
}

output "eks_ami_id" {
  description = "Latest EKS optimized AMI ID used by worker nodes"
  value       = data.aws_ssm_parameter.eks_ami.value
}
