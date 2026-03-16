# ⎈ ShopZen Helm Chart

Production-grade Helm chart with StatefulSet, HPA, Ingress, and Secrets.

## 📁 Chart Structure

```
shopzen/
├── Chart.yaml                        # Chart metadata
├── values.yaml                       # Default values
├── values-production.yaml            # Production overrides
└── templates/
    ├── _helpers.tpl                  # Reusable template helpers
    ├── NOTES.txt                     # Shown after install
    ├── namespace.yaml                # Kubernetes namespace
    ├── secrets.yaml                  # JWT + MongoDB secrets
    ├── configmap.yaml                # App config + MongoDB init
    ├── storageclass.yaml             # EBS gp3 StorageClass
    ├── mongodb-statefulset.yaml      # MongoDB StatefulSet + Services
    ├── backend-deployment.yaml       # Backend Deployment + Service + PDB
    ├── frontend-deployment.yaml      # Frontend Deployment + Service + PDB
    ├── hpa.yaml                      # HPA for backend + frontend
    ├── ingress.yaml                  # Ingress + ClusterIssuer (TLS)
    └── resource-quota.yaml           # ResourceQuota + LimitRange
```

## 🚀 Quick Install

### Step 1 — Prerequisites
```bash
# Install Nginx Ingress Controller
helm repo add ingress-nginx https://kubernetes.github.io/ingress-nginx
helm install ingress-nginx ingress-nginx/ingress-nginx \
  --namespace ingress-nginx --create-namespace

# Install cert-manager (for TLS)
helm repo add jetstack https://charts.jetstack.io
helm install cert-manager jetstack/cert-manager \
  --namespace cert-manager --create-namespace \
  --set installCRDs=true

# Install metrics-server (for HPA)
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml
```

### Step 2 — Install Chart
```bash
helm install shopzen ./shopzen \
  --namespace shopzen \
  --create-namespace \
  --set backend.image.repository=YOUR_DOCKERHUB/shopzen-backend \
  --set backend.image.tag=latest \
  --set frontend.image.repository=YOUR_DOCKERHUB/shopzen-frontend \
  --set frontend.image.tag=latest \
  --set secrets.jwtSecret="your-super-secret-jwt-key" \
  --set mongodb.auth.rootPassword="yourStrongPassword123" \
  --set ingress.host="shopzen.yourdomain.com" \
  --wait
```

### Step 3 — Verify
```bash
kubectl get all -n shopzen
kubectl get hpa -n shopzen
kubectl get ingress -n shopzen
kubectl get pvc -n shopzen
```

## 🔄 Upgrade
```bash
helm upgrade shopzen ./shopzen \
  --set backend.image.tag=v2.0 \
  --set frontend.image.tag=v2.0 \
  -n shopzen
```

## ⏪ Rollback
```bash
helm rollback shopzen -n shopzen
helm history shopzen -n shopzen
```

## 🗑️ Uninstall
```bash
helm uninstall shopzen -n shopzen
# Note: PVCs are kept to protect data
kubectl delete pvc -l app=shopzen -n shopzen  # Only if you want to delete data
```
