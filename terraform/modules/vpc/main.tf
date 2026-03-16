# ═══════════════════════════════════════════════════════════════
# VPC MODULE
# Creates everything needed for networking:
#   VPC → Subnets → IGW → NAT Gateway → Route Tables
#
# Why these pieces?
#   VPC         = Your private network on AWS
#   Public Sub  = Has direct internet access (load balancers go here)
#   Private Sub = No direct internet (worker nodes go here — safer)
#   IGW         = Door to the internet for public subnets
#   NAT Gateway = Lets private subnet resources go OUT to internet
#                 (to pull Docker images, etc) but blocks inbound
#   Route Table = GPS — tells packets where to go
# ═══════════════════════════════════════════════════════════════

# ── VPC ──────────────────────────────────────────────────────────
resource "aws_vpc" "main" {
  cidr_block = var.vpc_cidr

  # Both of these must be true for EKS to work
  enable_dns_hostnames = true
  enable_dns_support   = true

  tags = {
    Name = "${var.project_name}-${var.environment}-vpc"

    # These tags are REQUIRED for EKS to find subnets automatically
    # EKS uses these to know which VPC to use
    "kubernetes.io/cluster/${var.project_name}-${var.environment}" = "shared"
  }
}

# ── Internet Gateway ──────────────────────────────────────────────
# This is the door to the internet for PUBLIC subnets
# Without this, nothing in your VPC can reach the internet
resource "aws_internet_gateway" "main" {
  vpc_id = aws_vpc.main.id

  tags = {
    Name = "${var.project_name}-${var.environment}-igw"
  }
}

# ── Public Subnets ────────────────────────────────────────────────
# count = number of AZs (2 for practice, 3 for production)
# These are where: Load Balancers, NAT Gateways, Bastion hosts go
resource "aws_subnet" "public" {
  count = length(var.availability_zones)

  vpc_id            = aws_vpc.main.id
  cidr_block        = var.public_subnets[count.index]
  availability_zone = var.availability_zones[count.index]

  # Instances launched here get a public IP automatically
  map_public_ip_on_launch = true

  tags = {
    Name = "${var.project_name}-${var.environment}-public-${count.index + 1}"

    # Required: Tells EKS this subnet can have internet-facing Load Balancers
    "kubernetes.io/cluster/${var.project_name}-${var.environment}" = "shared"
    "kubernetes.io/role/elb"                                       = "1"
  }
}

# ── Private Subnets ───────────────────────────────────────────────
# Worker nodes go here — they have NO direct internet access
# They can still reach internet OUTBOUND via NAT Gateway
resource "aws_subnet" "private" {
  count = length(var.availability_zones)

  vpc_id            = aws_vpc.main.id
  cidr_block        = var.private_subnets[count.index]
  availability_zone = var.availability_zones[count.index]

  # No public IP for private subnet instances
  map_public_ip_on_launch = false

  tags = {
    Name = "${var.project_name}-${var.environment}-private-${count.index + 1}"

    # Required: Tells EKS this subnet can have internal Load Balancers
    "kubernetes.io/cluster/${var.project_name}-${var.environment}" = "owned"
    "kubernetes.io/role/internal-elb"                              = "1"
  }
}

# ── Elastic IPs for NAT Gateways ──────────────────────────────────
# Each NAT Gateway needs a static public IP
# One NAT per AZ for high availability
resource "aws_eip" "nat" {
  count  = length(var.availability_zones)
  domain = "vpc"

  # Must create IGW first before allocating EIP
  depends_on = [aws_internet_gateway.main]

  tags = {
    Name = "${var.project_name}-${var.environment}-nat-eip-${count.index + 1}"
  }
}

# ── NAT Gateways ──────────────────────────────────────────────────
# Placed in PUBLIC subnets (they need internet access to forward traffic)
# Private subnet resources use this to reach the internet
# One per AZ = if one AZ fails, others still work
resource "aws_nat_gateway" "main" {
  count = length(var.availability_zones)

  allocation_id = aws_eip.nat[count.index].id
  subnet_id     = aws_subnet.public[count.index].id

  tags = {
    Name = "${var.project_name}-${var.environment}-nat-${count.index + 1}"
  }

  # NAT Gateway needs IGW to exist first
  depends_on = [aws_internet_gateway.main]
}

# ════════════════════════════════════════════════════════════════
# ROUTE TABLES
# Think of these as GPS routing rules:
#   Public Route Table:  "send internet traffic → IGW"
#   Private Route Table: "send internet traffic → NAT Gateway"
# ════════════════════════════════════════════════════════════════

# ── Public Route Table ────────────────────────────────────────────
# One route table for ALL public subnets
resource "aws_route_table" "public" {
  vpc_id = aws_vpc.main.id

  # Route all internet-bound traffic to Internet Gateway
  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.main.id
  }

  tags = {
    Name = "${var.project_name}-${var.environment}-public-rt"
  }
}

# ── Associate public subnets with public route table ─────────────
resource "aws_route_table_association" "public" {
  count = length(var.availability_zones)

  subnet_id      = aws_subnet.public[count.index].id
  route_table_id = aws_route_table.public.id
}

# ── Private Route Tables ──────────────────────────────────────────
# One route table PER AZ (each points to its own NAT Gateway)
# Why separate? If AZ-A NAT fails, AZ-B traffic still routes correctly
resource "aws_route_table" "private" {
  count  = length(var.availability_zones)
  vpc_id = aws_vpc.main.id

  # Route internet-bound traffic to THIS AZ's NAT Gateway
  route {
    cidr_block     = "0.0.0.0/0"
    nat_gateway_id = aws_nat_gateway.main[count.index].id
  }

  tags = {
    Name = "${var.project_name}-${var.environment}-private-rt-${count.index + 1}"
  }
}

# ── Associate private subnets with private route tables ───────────
resource "aws_route_table_association" "private" {
  count = length(var.availability_zones)

  subnet_id      = aws_subnet.private[count.index].id
  route_table_id = aws_route_table.private[count.index].id
}

# ════════════════════════════════════════════════════════════════
# VPC FLOW LOGS
# Records all network traffic in your VPC to CloudWatch
# Useful for: debugging connectivity issues, security auditing
# ════════════════════════════════════════════════════════════════

# CloudWatch Log Group for VPC flow logs
resource "aws_cloudwatch_log_group" "vpc_flow_logs" {
  name              = "/aws/vpc/${var.project_name}-${var.environment}/flow-logs"
  retention_in_days = 7   # Keep 7 days of logs (practice — reduce cost)

  tags = {
    Name = "${var.project_name}-${var.environment}-vpc-flow-logs"
  }
}

# IAM Role for VPC Flow Logs to write to CloudWatch
resource "aws_iam_role" "vpc_flow_logs" {
  name = "${var.project_name}-${var.environment}-vpc-flow-logs-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Action = "sts:AssumeRole"
      Effect = "Allow"
      Principal = {
        Service = "vpc-flow-logs.amazonaws.com"
      }
    }]
  })
}

resource "aws_iam_role_policy" "vpc_flow_logs" {
  name = "${var.project_name}-${var.environment}-vpc-flow-logs-policy"
  role = aws_iam_role.vpc_flow_logs.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Action = [
        "logs:CreateLogGroup",
        "logs:CreateLogStream",
        "logs:PutLogEvents",
        "logs:DescribeLogGroups",
        "logs:DescribeLogStreams"
      ]
      Effect   = "Allow"
      Resource = "*"
    }]
  })
}

# Enable VPC Flow Logs
resource "aws_flow_log" "main" {
  iam_role_arn    = aws_iam_role.vpc_flow_logs.arn
  log_destination = aws_cloudwatch_log_group.vpc_flow_logs.arn
  traffic_type    = "ALL"   # Log ACCEPT, REJECT, and ALL traffic
  vpc_id          = aws_vpc.main.id

  tags = {
    Name = "${var.project_name}-${var.environment}-flow-log"
  }
}
