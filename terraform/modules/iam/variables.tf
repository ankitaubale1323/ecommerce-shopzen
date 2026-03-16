# ── IAM Module Variables ─────────────────────────────────────────

variable "project_name" {
  description = "Project name"
  type        = string
}

variable "environment" {
  description = "Environment name"
  type        = string
}

variable "aws_region" {
  description = "AWS region"
  type        = string
}

variable "aws_account_id" {
  description = "AWS Account ID — used in IAM policy ARNs"
  type        = string
}
