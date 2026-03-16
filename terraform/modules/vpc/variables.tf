# ── VPC Module Variables ─────────────────────────────────────────

variable "project_name" {
  description = "Project name used in resource naming"
  type        = string
}

variable "environment" {
  description = "Environment (dev/staging/production)"
  type        = string
}

variable "aws_region" {
  description = "AWS region"
  type        = string
}

variable "vpc_cidr" {
  description = "CIDR block for the VPC — defines your IP address range"
  type        = string
  # 10.0.0.0/16 = 65,534 available IP addresses
}

variable "availability_zones" {
  description = "List of AZs to deploy subnets into"
  type        = list(string)
  # Using 2 for practice: ["us-east-1a", "us-east-1b"]
  # Using 3 for production
}

variable "public_subnets" {
  description = "CIDR blocks for public subnets (must match number of AZs)"
  type        = list(string)
  # Each /24 = 254 usable IPs per subnet
}

variable "private_subnets" {
  description = "CIDR blocks for private subnets (must match number of AZs)"
  type        = list(string)
}
