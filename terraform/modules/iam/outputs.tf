# ── IAM Module Outputs ────────────────────────────────────────────

output "eks_cluster_role_arn" {
  description = "ARN of the EKS cluster IAM role — passed to EKS module"
  value       = aws_iam_role.eks_cluster.arn
}

output "eks_cluster_role_name" {
  description = "Name of the EKS cluster IAM role"
  value       = aws_iam_role.eks_cluster.name
}

output "eks_node_role_arn" {
  description = "ARN of the EKS node IAM role — passed to node groups"
  value       = aws_iam_role.eks_node.arn
}

output "eks_node_role_name" {
  description = "Name of the EKS node IAM role"
  value       = aws_iam_role.eks_node.name
}

output "eks_node_instance_profile_name" {
  description = "Instance profile name for worker nodes"
  value       = aws_iam_instance_profile.eks_node.name
}

output "ecr_backend_url" {
  description = "ECR URL for backend — use in Docker push/pull commands"
  value       = aws_ecr_repository.backend.repository_url
}

output "ecr_frontend_url" {
  description = "ECR URL for frontend — use in Docker push/pull commands"
  value       = aws_ecr_repository.frontend.repository_url
}

output "ecr_backend_arn" {
  description = "ECR backend repository ARN"
  value       = aws_ecr_repository.backend.arn
}

output "ecr_frontend_arn" {
  description = "ECR frontend repository ARN"
  value       = aws_ecr_repository.frontend.arn
}
