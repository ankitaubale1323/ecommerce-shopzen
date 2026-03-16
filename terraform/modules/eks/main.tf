# ═══════════════════════════════════════════════════════════════
# EKS MODULE
# Creates everything for the Kubernetes cluster:
#   1. Security Groups  (firewall rules)
#   2. EKS Cluster      (the control plane — managed by AWS)
#   3. Worker Nodes     (your EC2 instances that run pods)
#   4. Node Groups      (auto-scaling groups of worker nodes)
#   5. EKS Addons       (built-in plugins: DNS, networking, storage)
#   6. aws-auth ConfigMap (gives worker nodes permission to join)
# ═══════════════════════════════════════════════════════════════


# ════════════════════════════════════════════════════════════════
# STEP 1: SECURITY GROUPS
# Think of these as firewall rules — what traffic is ALLOWED
# We need 2 security groups:
#   1. Cluster SG  — for the EKS API server (control plane)
#   2. Node SG     — for worker node EC2 instances
# ════════════════════════════════════════════════════════════════

# ── Security Group: EKS Cluster (Control Plane) ───────────────────
resource "aws_security_group" "cluster" {
  name        = "${var.project_name}-${var.environment}-eks-cluster-sg"
  description = "Security group for EKS cluster API server"
  vpc_id      = var.vpc_id

  tags = {
    Name = "${var.project_name}-${var.environment}-eks-cluster-sg"
  }
}

# Allow nodes to communicate with the API server
resource "aws_security_group_rule" "cluster_ingress_nodes" {
  description              = "Allow worker nodes to communicate with API server"
  type                     = "ingress"
  from_port                = 443
  to_port                  = 443
  protocol                 = "tcp"
  security_group_id        = aws_security_group.cluster.id
  source_security_group_id = aws_security_group.nodes.id
}

# Allow your laptop to access kubectl (public access)
resource "aws_security_group_rule" "cluster_ingress_internet" {
  description       = "Allow kubectl access from internet (practice only)"
  type              = "ingress"
  from_port         = 443
  to_port           = 443
  protocol          = "tcp"
  security_group_id = aws_security_group.cluster.id
  cidr_blocks       = ["0.0.0.0/0"]
  # For production: replace with your office IP or VPN CIDR
}

# Cluster can send traffic anywhere (to communicate with nodes)
resource "aws_security_group_rule" "cluster_egress" {
  description       = "Allow all outbound traffic from cluster"
  type              = "egress"
  from_port         = 0
  to_port           = 0
  protocol          = "-1"
  security_group_id = aws_security_group.cluster.id
  cidr_blocks       = ["0.0.0.0/0"]
}

# ── Security Group: Worker Nodes ──────────────────────────────────
resource "aws_security_group" "nodes" {
  name        = "${var.project_name}-${var.environment}-eks-nodes-sg"
  description = "Security group for EKS worker nodes"
  vpc_id      = var.vpc_id

  tags = {
    Name = "${var.project_name}-${var.environment}-eks-nodes-sg"

    # This tag is REQUIRED — EKS uses it to find node security groups
    "kubernetes.io/cluster/${var.project_name}-${var.environment}" = "owned"
  }
}

# Nodes can talk to each other (pod-to-pod communication)
resource "aws_security_group_rule" "nodes_internal" {
  description              = "Allow nodes to communicate with each other"
  type                     = "ingress"
  from_port                = 0
  to_port                  = 65535
  protocol                 = "-1"
  security_group_id        = aws_security_group.nodes.id
  source_security_group_id = aws_security_group.nodes.id
}

# API server can send traffic to nodes (to schedule pods, health checks)
resource "aws_security_group_rule" "nodes_from_cluster" {
  description              = "Allow cluster control plane to communicate with nodes"
  type                     = "ingress"
  from_port                = 1025
  to_port                  = 65535
  protocol                 = "tcp"
  security_group_id        = aws_security_group.nodes.id
  source_security_group_id = aws_security_group.cluster.id
}

# Allow API server webhooks to reach node ports
resource "aws_security_group_rule" "nodes_from_cluster_443" {
  description              = "Allow cluster to communicate with nodes on 443"
  type                     = "ingress"
  from_port                = 443
  to_port                  = 443
  protocol                 = "tcp"
  security_group_id        = aws_security_group.nodes.id
  source_security_group_id = aws_security_group.cluster.id
}

# Load Balancer health checks reach nodes on NodePort range
resource "aws_security_group_rule" "nodes_from_alb" {
  description       = "Allow ALB health checks to reach node ports"
  type              = "ingress"
  from_port         = 30000
  to_port           = 32767
  protocol          = "tcp"
  security_group_id = aws_security_group.nodes.id
  cidr_blocks       = ["0.0.0.0/0"]
}

# Nodes can reach internet (to pull Docker images, AWS APIs)
resource "aws_security_group_rule" "nodes_egress" {
  description       = "Allow all outbound traffic from nodes"
  type              = "egress"
  from_port         = 0
  to_port           = 0
  protocol          = "-1"
  security_group_id = aws_security_group.nodes.id
  cidr_blocks       = ["0.0.0.0/0"]
}


# ════════════════════════════════════════════════════════════════
# STEP 2: EKS CLUSTER (CONTROL PLANE)
# This is the "brain" of Kubernetes
# AWS manages: API server, scheduler, etcd, controller manager
# You manage: worker nodes, pods, services
# ════════════════════════════════════════════════════════════════

resource "aws_eks_cluster" "main" {
  name     = "${var.project_name}-${var.environment}"
  role_arn = var.eks_cluster_role_arn
  version  = var.kubernetes_version

  vpc_config {
    # Worker nodes and control plane communicate via these subnets
    subnet_ids = concat(var.private_subnet_ids, var.public_subnet_ids)

    # Allow cluster to be accessed from within VPC
    endpoint_private_access = var.endpoint_private_access

    # Allow cluster to be accessed from internet (for practice)
    endpoint_public_access = var.endpoint_public_access

    # Attach our security group to the cluster
    security_group_ids = [aws_security_group.cluster.id]
  }

  # Send control plane logs to CloudWatch
  enabled_cluster_log_types = var.cluster_log_types

  tags = {
    Name = "${var.project_name}-${var.environment}-eks"
  }

  # Cluster depends on these policies being attached
  depends_on = [
    var.eks_cluster_role_arn
  ]
}

# CloudWatch Log Group for EKS control plane logs
resource "aws_cloudwatch_log_group" "eks" {
  name              = "/aws/eks/${var.project_name}-${var.environment}/cluster"
  retention_in_days = 7   # 7 days for practice (30+ for production)

  tags = {
    Name = "${var.project_name}-${var.environment}-eks-logs"
  }
}


# ════════════════════════════════════════════════════════════════
# STEP 3: WORKER NODE GROUPS
# These are the actual EC2 instances that run your pods
# Each node group = an Auto Scaling Group of EC2 instances
#
# We create node groups from the var.node_groups map:
#   - general (ON_DEMAND): always running, reliable
#   - spot (SPOT): cheaper but can be interrupted
# ════════════════════════════════════════════════════════════════

resource "aws_eks_node_group" "main" {
  # for_each creates one node group per entry in var.node_groups
  for_each = var.node_groups

  # Link to our EKS cluster
  cluster_name = aws_eks_cluster.main.name

  # Name format: shopzen-dev-general or shopzen-dev-spot
  node_group_name = "${var.project_name}-${var.environment}-${each.key}"

  # IAM role for the worker nodes
  node_role_arn = var.eks_node_role_arn

  # Place worker nodes in PRIVATE subnets (safer — no direct internet)
  subnet_ids = var.private_subnet_ids

  # EC2 instance type (t3.medium = 2 vCPU, 4GB RAM)
  instance_types = each.value.instance_types

  # EBS root volume size per node (GB)
  disk_size = each.value.disk_size

  # ON_DEMAND = full price, reliable
  # SPOT = 60-70% cheaper, can be interrupted by AWS
  capacity_type = each.value.capacity_type

  # ── Auto Scaling Configuration ─────────────────────────────────
  scaling_config {
    min_size     = each.value.min_size     # Never go below this
    max_size     = each.value.max_size     # Never go above this
    desired_size = each.value.desired_size # Start with this many
  }

  # ── Rolling Update Configuration ───────────────────────────────
  # When updating nodes (new AMI, instance type change):
  update_config {
    max_unavailable = 1  # Only take down 1 node at a time
    # This ensures your apps stay running during node updates
  }

  # ── Labels added to each node ──────────────────────────────────
  # Pods can use nodeSelector or nodeAffinity to target specific nodes
  labels = each.value.labels

  # ── Taints (optional) ──────────────────────────────────────────
  # Prevents pods from running on this node unless they tolerate the taint
  dynamic "taint" {
    for_each = each.value.taints
    content {
      key    = taint.value.key
      value  = taint.value.value
      effect = taint.value.effect
    }
  }

  tags = {
    Name = "${var.project_name}-${var.environment}-${each.key}-node-group"

    # Required for Cluster Autoscaler to find and scale this group
    "k8s.io/cluster-autoscaler/enabled"                            = "true"
    "k8s.io/cluster-autoscaler/${var.project_name}-${var.environment}" = "owned"
  }

  # Don't change desired_size when Cluster Autoscaler changes it
  lifecycle {
    ignore_changes = [scaling_config[0].desired_size]
  }
}


# ════════════════════════════════════════════════════════════════
# STEP 4: EKS ADDONS
# Built-in Kubernetes plugins managed by AWS
#
# coredns       = DNS resolution inside the cluster
#                 Pods use this to find services by name
# kube-proxy    = Network routing rules on every node
#                 Routes traffic to the right pod
# vpc-cni       = Gives pods real VPC IP addresses
#                 Pods look like regular EC2 instances to AWS
# ebs-csi-driver = Allows pods to use EBS volumes (for MongoDB PVC)
# ════════════════════════════════════════════════════════════════

resource "aws_eks_addon" "coredns" {
  cluster_name                = aws_eks_cluster.main.name
  addon_name                  = "coredns"
  resolve_conflicts_on_create = "OVERWRITE"
  resolve_conflicts_on_update = "OVERWRITE"

  tags = { Name = "${var.project_name}-${var.environment}-coredns" }

  # CoreDNS needs worker nodes to schedule on
  depends_on = [aws_eks_node_group.main]
}

resource "aws_eks_addon" "kube_proxy" {
  cluster_name                = aws_eks_cluster.main.name
  addon_name                  = "kube-proxy"
  resolve_conflicts_on_create = "OVERWRITE"
  resolve_conflicts_on_update = "OVERWRITE"

  tags = { Name = "${var.project_name}-${var.environment}-kube-proxy" }
}

resource "aws_eks_addon" "vpc_cni" {
  cluster_name                = aws_eks_cluster.main.name
  addon_name                  = "vpc-cni"
  resolve_conflicts_on_create = "OVERWRITE"
  resolve_conflicts_on_update = "OVERWRITE"

  tags = { Name = "${var.project_name}-${var.environment}-vpc-cni" }
}

resource "aws_eks_addon" "ebs_csi_driver" {
  cluster_name                = aws_eks_cluster.main.name
  addon_name                  = "aws-ebs-csi-driver"
  resolve_conflicts_on_create = "OVERWRITE"
  resolve_conflicts_on_update = "OVERWRITE"

  tags = { Name = "${var.project_name}-${var.environment}-ebs-csi" }

  # EBS CSI driver needs worker nodes running
  depends_on = [aws_eks_node_group.main]
}


# ════════════════════════════════════════════════════════════════
# STEP 5: aws-auth ConfigMap
# This is the BRIDGE between IAM and Kubernetes RBAC
#
# Without this: worker nodes CANNOT join the cluster
# With this: nodes authenticate using their IAM role
#
# Also used to give AWS IAM users/roles kubectl access
# ════════════════════════════════════════════════════════════════

resource "kubernetes_config_map_v1" "aws_auth" {
  metadata {
    name      = "aws-auth"
    namespace = "kube-system"
  }

  data = {
    # mapRoles: maps IAM roles to Kubernetes groups
    mapRoles = yamlencode([
      # Worker node role → system:bootstrappers and system:nodes groups
      # This is REQUIRED for nodes to join the cluster
      {
        rolearn  = var.eks_node_role_arn
        username = "system:node:{{EC2PrivateDNSName}}"
        groups = [
          "system:bootstrappers",
          "system:nodes"
        ]
      }
    ])
  }

  depends_on = [aws_eks_cluster.main]
}


# ════════════════════════════════════════════════════════════════
# STEP 6: DATA SOURCES
# Read existing AWS data (we don't create these)
# ════════════════════════════════════════════════════════════════

# Get auth token for the cluster (used by kubernetes provider)
data "aws_eks_cluster_auth" "main" {
  name = aws_eks_cluster.main.name
}

# Get the EKS optimized AMI (latest Amazon Linux 2 for EKS)
data "aws_ssm_parameter" "eks_ami" {
  name = "/aws/service/eks/optimized-ami/${var.kubernetes_version}/amazon-linux-2/recommended/image_id"
}
