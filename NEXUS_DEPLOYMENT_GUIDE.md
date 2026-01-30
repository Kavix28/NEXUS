# Nexus — Production Deployment Guide

**Version**: 1.0  
**Last Updated**: January 24, 2026  
**Target Environment**: Kubernetes on Cloud Provider (AWS/GCP/Azure)

---

## Table of Contents

1. [Prerequisites](#1-prerequisites)
2. [Infrastructure Setup](#2-infrastructure-setup)
3. [Database Configuration](#3-database-configuration)
4. [Redis Setup](#4-redis-setup)
5. [Application Deployment](#5-application-deployment)
6. [Monitoring & Observability](#6-monitoring--observability)
7. [SSL/TLS Configuration](#7-ssltls-configuration)
8. [Scaling Configuration](#8-scaling-configuration)
9. [Backup & Recovery](#9-backup--recovery)
10. [Security Hardening](#10-security-hardening)
11. [Troubleshooting](#11-troubleshooting)
12. [Rollback Procedures](#12-rollback-procedures)

---

## 1. Prerequisites

### 1.1 Required Tools

Install the following on your local machine:

```bash
# Kubernetes CLI
curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
sudo install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl

# Helm (package manager)
curl https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash

# Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Verify installations
kubectl version --client
helm version
docker --version
```

### 1.2 Cloud Account Setup

**For AWS**:
```bash
# Install AWS CLI
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install

# Configure credentials
aws configure
# Enter: Access Key ID, Secret Access Key, Region (e.g., us-east-1)
```

**For GCP**:
```bash
# Install gcloud CLI
curl https://sdk.cloud.google.com | bash
exec -l $SHELL

# Initialize
gcloud init

# Configure kubectl
gcloud container clusters get-credentials <cluster-name> --region=<region>
```

### 1.3 Domain Name

Register a domain and configure DNS:
- **Production**: nexus.yourdomain.com
- **Staging**: staging-nexus.yourdomain.com

---

## 2. Infrastructure Setup

### 2.1 Create Kubernetes Cluster

**AWS (EKS)**:
```bash
# Create cluster (3 nodes, t3.medium)
eksctl create cluster \
  --name nexus-production \
  --region us-east-1 \
  --nodegroup-name nexus-nodes \
  --node-type t3.medium \
  --nodes 3 \
  --nodes-min 3 \
  --nodes-max 10 \
  --managed

# Verify
kubectl get nodes
```

**GCP (GKE)**:
```bash
# Create cluster
gcloud container clusters create nexus-production \
  --zone us-central1-a \
  --machine-type e2-medium \
--num-nodes 3 \
  --enable-autoscaling \
  --min-nodes 3 \
  --max-nodes 10

# Get credentials
gcloud container clusters get-credentials nexus-production --zone us-central1-a
```

### 2.2 Install Ingress Controller

```bash
# NGINX Ingress Controller
helm repo add ingress-nginx https://kubernetes.github.io/ingress-nginx
helm repo update

helm install nginx-ingress ingress-nginx/ingress-nginx \
  --namespace ingress-nginx \
  --create-namespace \
  --set controller.service.type=LoadBalancer

# Verify
kubectl get svc -n ingress-nginx
# Note the EXTERNAL-IP for DNS configuration
```

### 2.3 Install Cert-Manager (SSL)

```bash
# Cert-Manager for automatic SSL
helm repo add jetstack https://charts.jetstack.io
helm repo update

helm install cert-manager jetstack/cert-manager \
  --namespace cert-manager \
  --create-namespace \
  --version v1.13.0 \
  --set installCRDs=true

# Verify
kubectl get pods -n cert-manager
```

---

## 3. Database Configuration

### 3.1 Managed PostgreSQL (Recommended)

**AWS RDS**:
```bash
# Create PostgreSQL instance
aws rds create-db-instance \
  --db-instance-identifier nexus-postgres \
  --db-instance-class db.t3.medium \
  --engine postgres \
  --engine-version 16.1 \
  --master-username nexusadmin \
  --master-user-password <STRONG_PASSWORD> \
  --allocated-storage 100 \
  --backup-retention-period 7 \
  --multi-az \
  --publicly-accessible false

# Get endpoint
aws rds describe-db-instances \
  --db-instance-identifier nexus-postgres \
  --query 'DBInstances[0].Endpoint.Address'
```

**GCP Cloud SQL**:
```bash
# Create PostgreSQL instance
gcloud sql instances create nexus-postgres \
  --database-version=POSTGRES_16 \
  --tier=db-custom-2-8192 \
  --region=us-central1 \
  --backup \
  --backup-start-time=02:00

# Create database
gcloud sql databases create nexus --instance=nexus-postgres

# Create user
gcloud sql users create nexusadmin \
  --instance=nexus-postgres \
  --password=<STRONG_PASSWORD>
```

### 3.2 Create Kubernetes Secret

```bash
# Create secret for database credentials
kubectl create secret generic nexus-db-secret \
  --from-literal=DATABASE_URL='postgresql://nexusadmin:<PASSWORD>@<DB_ENDPOINT>:5432/nexus'
```

### 3.3 Run Migrations

```bash
# Connect to database and run schema
psql $DATABASE_URL -f apps/server/src/db/schema.sql
```

---

## 4. Redis Setup

### 4.1 Managed Redis (Recommended)

**AWS ElastiCache**:
```bash
# Create Redis cluster
aws elasticache create-replication-group \
  --replication-group-id nexus-redis \
  --replication-group-description "Nexus Redis Cluster" \
  --engine redis \
  --cache-node-type cache.t3.medium \
  --num-cache-clusters 2 \
  --automatic-failover-enabled

# Get endpoint
aws elasticache describe-replication-groups \
  --replication-group-id nexus-redis \
  --query 'ReplicationGroups[0].NodeGroups[0].PrimaryEndpoint.Address'
```

**GCP Memorystore**:
```bash
# Create Redis instance
gcloud redis instances create nexus-redis \
  --size=5 \
  --region=us-central1 \
  --tier=standard

# Get connection info
gcloud redis instances describe nexus-redis --region=us-central1
```

### 4.2 Create Secret

```bash
kubectl create secret generic nexus-redis-secret \
  --from-literal=REDIS_URL='redis://<REDIS_ENDPOINT>:6379'
```

---

## 5. Application Deployment

### 5.1 Build Docker Images

**Backend**:
```dockerfile
# apps/server/Dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./
RUN npm ci --production
EXPOSE 3001
CMD ["node", "dist/index.js"]
```

**Frontend**:
```dockerfile
# apps/client/Dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/package*.json ./
RUN npm ci --production
EXPOSE 3000
CMD ["npm", "start"]
```

**Build and Push**:
```bash
# Build images
docker build -t <your-registry>/nexus-server:v1.0.0 -f apps/server/Dockerfile .
docker build -t <your-registry>/nexus-client:v1.0.0 -f apps/client/Dockerfile .

# Push to registry
docker push <your-registry>/nexus-server:v1.0.0
docker push <your-registry>/nexus-client:v1.0.0
```

### 5.2 Kubernetes Deployment Manifests

**Backend Deployment** (`k8s/server-deployment.yaml`):
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: nexus-server
  namespace: nexus
spec:
  replicas: 3
  selector:
    matchLabels:
      app: nexus-server
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxUnavailable: 1
      maxSurge: 1
  template:
    metadata:
      labels:
        app: nexus-server
    spec:
      containers:
      - name: server
        image: <your-registry>/nexus-server:v1.0.0
        ports:
        - containerPort: 3001
        env:
        - name: NODE_ENV
          value: "production"
        - name: PORT
          value: "3001"
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: nexus-db-secret
              key: DATABASE_URL
        - name: REDIS_URL
          valueFrom:
            secretKeyRef:
              name: nexus-redis-secret
              key: REDIS_URL
        - name: JWT_SECRET
          valueFrom:
            secretKeyRef:
              name: nexus-secrets
              key: JWT_SECRET
        resources:
          requests:
            memory: "512Mi"
            cpu: "500m"
          limits:
            memory: "2Gi"
            cpu: "2000m"
        readinessProbe:
          httpGet:
            path: /health
            port: 3001
          initialDelaySeconds: 5
          periodSeconds: 5
        livenessProbe:
          httpGet:
            path: /health
            port: 3001
          initialDelaySeconds: 15
          periodSeconds: 10
---
apiVersion: v1
kind: Service
metadata:
  name: nexus-server-service
  namespace: nexus
spec:
  selector:
    app: nexus-server
  ports:
  - protocol: TCP
    port: 3001
    targetPort: 3001
  type: ClusterIP
```

**Frontend Deployment** (`k8s/client-deployment.yaml`):
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: nexus-client
  namespace: nexus
spec:
  replicas: 3
  selector:
    matchLabels:
      app: nexus-client
  template:
    metadata:
      labels:
        app: nexus-client
    spec:
      containers:
      - name: client
        image: <your-registry>/nexus-client:v1.0.0
        ports:
        - containerPort: 3000
        env:
        - name: NEXT_PUBLIC_SOCKET_URL
          value: "https://nexus.yourdomain.com"
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "1Gi"
            cpu: "1000m"
---
apiVersion: v1
kind: Service
metadata:
  name: nexus-client-service
  namespace: nexus
spec:
  selector:
    app: nexus-client
  ports:
  - protocol: TCP
    port: 3000
    targetPort: 3000
  type: ClusterIP
```

**Ingress** (`k8s/ingress.yaml`):
```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: nexus-ingress
  namespace: nexus
  annotations:
    cert-manager.io/cluster-issuer: "letsencrypt-prod"
    nginx.ingress.kubernetes.io/ssl-redirect: "true"
    nginx.ingress.kubernetes.io/websocket-services: "nexus-server-service"
spec:
  ingressClassName: nginx
  tls:
  - hosts:
    - nexus.yourdomain.com
    secretName: nexus-tls
  rules:
  - host: nexus.yourdomain.com
    http:
      paths:
      - path: /socket.io
        pathType: Prefix
        backend:
          service:
            name: nexus-server-service
            port:
              number: 3001
      - path: /
        pathType: Prefix
        backend:
          service:
            name: nexus-client-service
            port:
              number: 3000
```

### 5.3 Deploy to Kubernetes

```bash
# Create namespace
kubectl create namespace nexus

# Create secrets
kubectl create secret generic nexus-secrets \
  --namespace nexus \
  --from-literal=JWT_SECRET=$(openssl rand -hex 32) \
  --from-literal=JWT_REFRESH_SECRET=$(openssl rand -hex 32)

# Apply deployments
kubectl apply -f k8s/server-deployment.yaml
kubectl apply -f k8s/client-deployment.yaml
kubectl apply -f k8s/ingress.yaml

# Verify
kubectl get pods -n nexus
kubectl get svc -n nexus
kubectl get ingress -n nexus
```

---

## 6. Monitoring & Observability

### 6.1 Install Prometheus & Grafana

```bash
# Add Prometheus Helm repo
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo update

# Install Prometheus
helm install prometheus prometheus-community/kube-prometheus-stack \
  --namespace monitoring \
  --create-namespace

# Verify
kubectl get pods -n monitoring
```

### 6.2 Access Grafana

```bash
# Port forward Grafana
kubectl port-forward -n monitoring svc/prometheus-grafana 3000:80

# Default credentials
# Username: admin
# Password: (get from secret)
kubectl get secret -n monitoring prometheus-grafana \
  -o jsonpath="{.data.admin-password}" | base64 --decode
```

### 6.3 Configure Dashboards

Import Nexus-specific dashboards:
- Node.js application metrics
- Socket.IO connections
- PostgreSQL queries
- Redis operations

Dashboard JSON available in `k8s/dashboards/nexus-dashboard.json`

---

## 7. SSL/TLS Configuration

### 7.1 Create ClusterIssuer

```yaml
# k8s/cert-issuer.yaml
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: letsencrypt-prod
spec:
  acme:
    server: https://acme-v02.api.letsencrypt.org/directory
    email: admin@yourdomain.com
    privateKeySecretRef:
      name: letsencrypt-prod
    solvers:
    - http01:
        ingress:
          class: nginx
```

```bash
kubectl apply -f k8s/cert-issuer.yaml
```

### 7.2 Verify SSL Certificate

```bash
# Check certificate status
kubectl describe certificate nexus-tls -n nexus

# Should show: Ready=True
```

---

## 8. Scaling Configuration

### 8.1 Horizontal Pod Autoscaler

**Server HPA** (`k8s/server-hpa.yaml`):
```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: nexus-server-hpa
  namespace: nexus
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: nexus-server
  minReplicas: 3
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
  - type: Resource
    resource:
      name: memory
      target:
        type: Utilization
        averageUtilization: 75
```

```bash
kubectl apply -f k8s/server-hpa.yaml
```

### 8.2 Cluster Autoscaler

**AWS**:
```bash
# Enable cluster autoscaler
kubectl apply -f https://raw.githubusercontent.com/kubernetes/autoscaler/master/cluster-autoscaler/cloudprovider/aws/examples/cluster-autoscaler-autodiscover.yaml
```

**GCP**:
```bash
# Already enabled with --enable-autoscaling flag during cluster creation
```

---

## 9. Backup & Recovery

### 9.1 Database Backups

**Automated Backups** (configured during RDS/Cloud SQL setup):
- Daily automated backups
- 7-day retention period
- Point-in-time recovery enabled

**Manual Backup**:
```bash
# AWS RDS
aws rds create-db-snapshot \
  --db-instance-identifier nexus-postgres \
  --db-snapshot-identifier nexus-manual-backup-$(date +%Y%m%d)

# GCP Cloud SQL
gcloud sql backups create --instance=nexus-postgres
```

### 9.2 Restore from Backup

```bash
# AWS RDS
aws rds restore-db-instance-from-db-snapshot \
  --db-instance-identifier nexus-postgres-restored \
  --db-snapshot-identifier nexus-manual-backup-20260124

# GCP Cloud SQL
gcloud sql backups restore <BACKUP_ID> \
  --backup-instance=nexus-postgres \
  --backup-instance=nexus-postgres
```

### 9.3 Disaster Recovery Plan

1. **Database Failure**:
   - Restore from latest automated backup (<7 days data loss)
   - Update DATABASE_URL secret
   - Restart server pods

2. **Complete Cluster Failure**:
   - Recreate cluster in different region
   - Restore database from backup
   - Redeploy application
   - Update DNS to new load balancer IP

---

## 10. Security Hardening

### 10.1 Network Policies

```yaml
# k8s/network-policy.yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: nexus-network-policy
  namespace: nexus
spec:
  podSelector:
    matchLabels:
      app: nexus-server
  policyTypes:
  - Ingress
  - Egress
  ingress:
  - from:
    - podSelector:
        matchLabels:
          app: nexus-client
    ports:
    - protocol: TCP
      port: 3001
  egress:
  - to:
    - podSelector: {}
    ports:
    - protocol: TCP
      port: 5432  # PostgreSQL
    - protocol: TCP
      port: 6379  # Redis
```

### 10.2 Pod Security Standards

```yaml
# k8s/pod-security-standard.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: nexus
  labels:
    pod-security.kubernetes.io/enforce: restricted
    pod-security.kubernetes.io/audit: restricted
    pod-security.kubernetes.io/warn: restricted
```

### 10.3 Secrets Rotation

```bash
# Rotate JWT secrets quarterly
NEW_JWT_SECRET=$(openssl rand -hex 32)

kubectl create secret generic nexus-secrets \
  --namespace nexus \
  --from-literal=JWT_SECRET=$NEW_JWT_SECRET \
  --dry-run=client -o yaml | kubectl apply -f -

# Restart pods to pick up new secret
kubectl rollout restart deployment/nexus-server -n nexus
```

---

## 11. Troubleshooting

### 11.1 Pod Not Starting

```bash
# Check pod status
kubectl get pods -n nexus

# View logs
kubectl logs <pod-name> -n nexus

# Describe pod for events
kubectl describe pod <pod-name> -n nexus

# Common issues:
# - Image pull error: Check registry credentials
# - CrashLoopBackOff: Check application logs
# - Pending: Check resource availability
```

### 11.2 Database Connection Issues

```bash
# Test database connectivity from pod
kubectl exec -it <server-pod> -n nexus -- sh
apk add postgresql-client
psql $DATABASE_URL

# Check secret
kubectl get secret nexus-db-secret -n nexus -o yaml
```

### 11.3 High Latency

```bash
# Check pod resources
kubectl top pods -n nexus

# Check HPA status
kubectl get hpa -n nexus

# Scale manually if needed
kubectl scale deployment nexus-server --replicas=5 -n nexus
```

---

## 12. Rollback Procedures

### 12.1 Rollback Deployment

```bash
# View rollout history
kubectl rollout history deployment/nexus-server -n nexus

# Rollback to previous version
kubectl rollout undo deployment/nexus-server -n nexus

# Rollback to specific revision
kubectl rollout undo deployment/nexus-server --to-revision=2 -n nexus

# Check status
kubectl rollout status deployment/nexus-server -n nexus
```

### 12.2 Blue-Green Deployment

```bash
# Deploy new version with different label
kubectl apply -f k8s/server-deployment-v2.yaml

# Update service to point to new version
kubectl patch service nexus-server-service -n nexus \
  -p '{"spec":{"selector":{"version":"v2"}}}'

# Rollback if issues
kubectl patch service nexus-server-service -n nexus \
  -p '{"spec":{"selector":{"version":"v1"}}}'
```

---

## 13. Production Checklist

Before going live, verify:

### 13.1 Infrastructure
- [ ] Kubernetes cluster running with 3+ nodes
- [ ] Managed PostgreSQL with backups enabled
- [ ] Redis cluster configured
- [ ] Load balancer provisioned
- [ ] DNS configured and propagated

### 13.2 Security
- [ ] SSL certificate active and valid
- [ ] Secrets created and rotated
- [ ] Network policies applied
- [ ] Pod security standards enforced
- [ ] Database not publicly accessible

### 13.3 Monitoring
- [ ] Prometheus collecting metrics
- [ ] Grafana dashboards configured
- [ ] Alerts configured (email/Slack)
- [ ] Log aggregation setup

### 13.4 Scaling
- [ ] HPA configured for server pods
- [ ] Cluster autoscaler enabled
- [ ] Resource limits set appropriately
- [ ] Load testing completed

### 13.5 Backup & Recovery
- [ ] Automated database backups verified
- [ ] Recovery procedure tested
- [ ] Disaster recovery plan documented

---

## 14. Post-Deployment

### 14.1 Smoke Tests

```bash
# Test health endpoint
curl https://nexus.yourdomain.com/health

# Test WebSocket connection
wscat -c wss://nexus.yourdomain.com/socket.io

# Run load tests
npm run load-test:baseline
```

### 14.2 Monitoring First 24 Hours

Watch for:
- Error rate spikes
- Memory leaks
- Database connection pool exhaustion
- Slow query logs
- SSL certificate issues

### 14.3 Performance Tuning

Based on metrics:
- Adjust HPA thresholds
- Tune database connection pools
- Optimize Redis cache TTL
- Configure CDN if needed

---

**Deployment Guide End**  
**Version**: 1.0  
**Last Updated**: January 24, 2026

For support, consult:
- NEXUS_PROJECT_EVOLUTION.md (architecture overview)
- PHASE_6_IMPLEMENTATION_PLAN.md (scaling details)
- PHASE_6B_IMPLEMENTATION_PLAN.md (load testing)
