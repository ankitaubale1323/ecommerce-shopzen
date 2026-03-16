# ═══════════════════════════════════════════════════════════════
# IAM MODULE
# Creates all IAM Roles and Policies needed for EKS
#
# Why IAM Roles?
#   AWS requires every service to have an IDENTITY (role)
#   and PERMISSIONS (policies) before it can do anything.
#
# We create 2 main roles:
#   1. EKS CLUSTER ROLE  — the control plane uses this
#   2. EKS NODE ROLE     — worker nodes use this
#
# Plus: ECR repositories for Docker images
# ═══════════════════════════════════════════════════════════════


# ════════════════════════════════════════════════════════════════
# ROLE 1: EKS CLUSTER ROLE
# The EKS control plane uses this role to:
#   - Create/manage Load Balancers on your behalf
#   - Create/manage Security Groups
#   - Create/manage Network Interfaces
#   - Write metrics to CloudWatch
# ════════════════════════════════════════════════════════════════

resource "aws_iam_role" "eks_cluster" {
  name = "${var.project_name}-${var.environment}-eks-cluster-role"

  # Trust Policy: WHO can assume this role
  # Only the EKS service can assume this role
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "eks.amazonaws.com"
        }
      }
    ]
  })

  tags = {
    Name = "${var.project_name}-${var.environment}-eks-cluster-role"
    Purpose = "EKS Control Plane Role"
  }
}

# ── Policy 1: AmazonEKSClusterPolicy ─────────────────────────────
# Gives EKS permission to manage AWS resources for the cluster
# Includes: EC2, ELB, IAM, AutoScaling permissions
resource "aws_iam_role_policy_attachment" "eks_cluster_policy" {
  policy_arn = "arn:aws:iam::aws:policy/AmazonEKSClusterPolicy"
  role       = aws_iam_role.eks_cluster.name
}

# ── Policy 2: AmazonEKSVPCResourceController ──────────────────────
# Required for: Security Groups for Pods feature
# Allows EKS to manage network interfaces in your VPC
resource "aws_iam_role_policy_attachment" "eks_vpc_resource_controller" {
  policy_arn = "arn:aws:iam::aws:policy/AmazonEKSVPCResourceController"
  role       = aws_iam_role.eks_cluster.name
}


# ════════════════════════════════════════════════════════════════
# ROLE 2: EKS NODE ROLE (WORKER NODE ROLE)
# Every EC2 worker node uses this role to:
#   - Pull Docker images from ECR
#   - Register itself with the EKS cluster
#   - Send logs/metrics to CloudWatch
#   - Use AWS Systems Manager (SSM) for remote access
# ════════════════════════════════════════════════════════════════

resource "aws_iam_role" "eks_node" {
  name = "${var.project_name}-${var.environment}-eks-node-role"

  # Trust Policy: EC2 instances can assume this role
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "ec2.amazonaws.com"
        }
      }
    ]
  })

  tags = {
    Name    = "${var.project_name}-${var.environment}-eks-node-role"
    Purpose = "EKS Worker Node Role"
  }
}

# ── Policy 1: AmazonEKSWorkerNodePolicy ───────────────────────────
# Core permissions for worker nodes:
#   - Register with EKS cluster
#   - Read cluster configuration
#   - Describe EC2 instances and tags
resource "aws_iam_role_policy_attachment" "eks_worker_node_policy" {
  policy_arn = "arn:aws:iam::aws:policy/AmazonEKSWorkerNodePolicy"
  role       = aws_iam_role.eks_node.name
}

# ── Policy 2: AmazonEKS_CNI_Policy ───────────────────────────────
# Required for: AWS VPC CNI plugin (pod networking)
# Allows worker nodes to:
#   - Assign IP addresses to pods from the VPC CIDR
#   - Create/delete/describe network interfaces
#   - Attach/detach network interfaces to EC2 instances
resource "aws_iam_role_policy_attachment" "eks_cni_policy" {
  policy_arn = "arn:aws:iam::aws:policy/AmazonEKS_CNI_Policy"
  role       = aws_iam_role.eks_node.name
}

# ── Policy 3: AmazonEC2ContainerRegistryReadOnly ──────────────────
# Allows worker nodes to PULL Docker images from ECR
# Read-only — nodes can pull images but NOT push them
resource "aws_iam_role_policy_attachment" "ecr_read_only" {
  policy_arn = "arn:aws:iam::aws:policy/AmazonEC2ContainerRegistryReadOnly"
  role       = aws_iam_role.eks_node.name
}

# ── Policy 4: AmazonSSMManagedInstanceCore ────────────────────────
# Allows AWS Systems Manager to connect to worker nodes
# Use case: Run commands on worker nodes WITHOUT SSH keys
# Great for: Debugging pods, checking logs, troubleshooting
resource "aws_iam_role_policy_attachment" "ssm_policy" {
  policy_arn = "arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore"
  role       = aws_iam_role.eks_node.name
}

# ── Policy 5: CloudWatch Agent Policy ────────────────────────────
# Allows worker nodes to send logs and metrics to CloudWatch
resource "aws_iam_role_policy_attachment" "cloudwatch_agent" {
  policy_arn = "arn:aws:iam::aws:policy/CloudWatchAgentServerPolicy"
  role       = aws_iam_role.eks_node.name
}

# ── Policy 6: Custom Node Policy (extra permissions) ─────────────
# Additional permissions needed for:
#   - EBS CSI Driver (persistent volumes)
#   - Cluster Autoscaler (auto-scaling worker nodes)
#   - Load Balancer Controller (creating ALB/NLB)
resource "aws_iam_role_policy" "eks_node_custom" {
  name = "${var.project_name}-${var.environment}-eks-node-custom-policy"
  role = aws_iam_role.eks_node.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [

      # ── EBS CSI Driver permissions ─────────────────────────────
      # Needed for: Persistent Volumes (MongoDB data storage)
      {
        Effect = "Allow"
        Action = [
          "ec2:CreateVolume",
          "ec2:CreateTags",
          "ec2:DeleteVolume",
          "ec2:DetachVolume",
          "ec2:AttachVolume",
          "ec2:DescribeVolumes",
          "ec2:DescribeVolumeStatus",
          "ec2:DescribeInstances",
          "ec2:DescribeAvailabilityZones",
          "ec2:ModifyVolume"
        ]
        Resource = "*"
      },

      # ── Cluster Autoscaler permissions ─────────────────────────
      # Needed for: Automatically adding/removing worker nodes
      {
        Effect = "Allow"
        Action = [
          "autoscaling:DescribeAutoScalingGroups",
          "autoscaling:DescribeAutoScalingInstances",
          "autoscaling:DescribeLaunchConfigurations",
          "autoscaling:DescribeScalingActivities",
          "autoscaling:DescribeTags",
          "autoscaling:SetDesiredCapacity",
          "autoscaling:TerminateInstanceInAutoScalingGroup",
          "ec2:DescribeLaunchTemplateVersions",
          "ec2:DescribeImages",
          "ec2:GetInstanceTypesFromInstanceRequirements",
          "eks:DescribeNodegroup"
        ]
        Resource = "*"
      },

      # ── ECR permissions (read + push for CI/CD) ────────────────
      {
        Effect = "Allow"
        Action = [
          "ecr:GetAuthorizationToken",
          "ecr:BatchCheckLayerAvailability",
          "ecr:GetDownloadUrlForLayer",
          "ecr:BatchGetImage",
          "ecr:DescribeRepositories",
          "ecr:ListImages"
        ]
        Resource = "*"
      },

      # ── CloudWatch Logs ────────────────────────────────────────
      {
        Effect = "Allow"
        Action = [
          "logs:CreateLogGroup",
          "logs:CreateLogStream",
          "logs:PutLogEvents",
          "logs:DescribeLogStreams"
        ]
        Resource = "arn:aws:logs:*:*:*"
      }
    ]
  })
}

# ── Instance Profile ──────────────────────────────────────────────
# EC2 instances use "Instance Profiles" to assume IAM roles
# The node group attaches this profile to each EC2 worker node
resource "aws_iam_instance_profile" "eks_node" {
  name = "${var.project_name}-${var.environment}-eks-node-profile"
  role = aws_iam_role.eks_node.name

  tags = {
    Name = "${var.project_name}-${var.environment}-eks-node-profile"
  }
}


# ════════════════════════════════════════════════════════════════
# ECR REPOSITORIES
# Private Docker image registries inside AWS
# Worker nodes pull images from here (faster + no Docker Hub limits)
# ════════════════════════════════════════════════════════════════

# ── Backend ECR Repository ────────────────────────────────────────
resource "aws_ecr_repository" "backend" {
  name                 = "${var.project_name}/backend"
  image_tag_mutability = "MUTABLE"  # Same tag can be overwritten (latest)

  # Scan images for known vulnerabilities on push
  image_scanning_configuration {
    scan_on_push = true
  }

  # Encrypt images at rest
  encryption_configuration {
    encryption_type = "AES256"
  }

  tags = {
    Name      = "${var.project_name}-backend-ecr"
    Component = "backend"
  }
}

# ── Frontend ECR Repository ───────────────────────────────────────
resource "aws_ecr_repository" "frontend" {
  name                 = "${var.project_name}/frontend"
  image_tag_mutability = "MUTABLE"

  image_scanning_configuration {
    scan_on_push = true
  }

  encryption_configuration {
    encryption_type = "AES256"
  }

  tags = {
    Name      = "${var.project_name}-frontend-ecr"
    Component = "frontend"
  }
}

# ── ECR Lifecycle Policies ────────────────────────────────────────
# Automatically delete old images to save storage costs
# Keep only the last 10 images

resource "aws_ecr_lifecycle_policy" "backend" {
  repository = aws_ecr_repository.backend.name

  policy = jsonencode({
    rules = [
      {
        rulePriority = 1
        description  = "Keep only last 10 images — delete older ones"
        selection = {
          tagStatus   = "any"
          countType   = "imageCountMoreThan"
          countNumber = 10
        }
        action = {
          type = "expire"
        }
      }
    ]
  })
}

resource "aws_ecr_lifecycle_policy" "frontend" {
  repository = aws_ecr_repository.frontend.name

  policy = jsonencode({
    rules = [
      {
        rulePriority = 1
        description  = "Keep only last 10 images"
        selection = {
          tagStatus   = "any"
          countType   = "imageCountMoreThan"
          countNumber = 10
        }
        action = {
          type = "expire"
        }
      }
    ]
  })
}

# ── ECR Repository Policy ─────────────────────────────────────────
# Allow this AWS account to push/pull images
resource "aws_ecr_repository_policy" "backend" {
  repository = aws_ecr_repository.backend.name

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid    = "AllowPushPull"
        Effect = "Allow"
        Principal = {
          AWS = "arn:aws:iam::${var.aws_account_id}:root"
        }
        Action = [
          "ecr:GetDownloadUrlForLayer",
          "ecr:BatchGetImage",
          "ecr:BatchCheckLayerAvailability",
          "ecr:PutImage",
          "ecr:InitiateLayerUpload",
          "ecr:UploadLayerPart",
          "ecr:CompleteLayerUpload",
          "ecr:DescribeRepositories",
          "ecr:GetRepositoryPolicy",
          "ecr:ListImages",
          "ecr:DeleteRepository",
          "ecr:BatchDeleteImage",
          "ecr:SetRepositoryPolicy",
          "ecr:DeleteRepositoryPolicy"
        ]
      }
    ]
  })
}

resource "aws_ecr_repository_policy" "frontend" {
  repository = aws_ecr_repository.frontend.name

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid    = "AllowPushPull"
        Effect = "Allow"
        Principal = {
          AWS = "arn:aws:iam::${var.aws_account_id}:root"
        }
        Action = [
          "ecr:GetDownloadUrlForLayer",
          "ecr:BatchGetImage",
          "ecr:BatchCheckLayerAvailability",
          "ecr:PutImage",
          "ecr:InitiateLayerUpload",
          "ecr:UploadLayerPart",
          "ecr:CompleteLayerUpload",
          "ecr:DescribeRepositories",
          "ecr:GetRepositoryPolicy",
          "ecr:ListImages"
        ]
      }
    ]
  })
}
