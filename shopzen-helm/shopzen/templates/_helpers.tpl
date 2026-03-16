{{/*
─────────────────────────────────────────────────────────────────
ShopZen Helm Chart — Template Helpers
─────────────────────────────────────────────────────────────────
*/}}

{{/* Chart name */}}
{{- define "shopzen.name" -}}
{{- default .Chart.Name .Values.nameOverride | trunc 63 | trimSuffix "-" }}
{{- end }}

{{/* Full name */}}
{{- define "shopzen.fullname" -}}
{{- if .Values.fullnameOverride }}
{{- .Values.fullnameOverride | trunc 63 | trimSuffix "-" }}
{{- else }}
{{- .Release.Name | trunc 63 | trimSuffix "-" }}
{{- end }}
{{- end }}

{{/* Chart label */}}
{{- define "shopzen.chart" -}}
{{- printf "%s-%s" .Chart.Name .Chart.Version | replace "+" "_" | trunc 63 | trimSuffix "-" }}
{{- end }}

{{/* Common labels */}}
{{- define "shopzen.labels" -}}
helm.sh/chart: {{ include "shopzen.chart" . }}
app.kubernetes.io/name: {{ include "shopzen.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
app.kubernetes.io/version: {{ .Chart.AppVersion | quote }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
{{- end }}

{{/* Backend labels */}}
{{- define "shopzen.backendLabels" -}}
{{ include "shopzen.labels" . }}
app.kubernetes.io/component: backend
app: shopzen
component: backend
{{- end }}

{{/* Frontend labels */}}
{{- define "shopzen.frontendLabels" -}}
{{ include "shopzen.labels" . }}
app.kubernetes.io/component: frontend
app: shopzen
component: frontend
{{- end }}

{{/* MongoDB labels */}}
{{- define "shopzen.mongodbLabels" -}}
{{ include "shopzen.labels" . }}
app.kubernetes.io/component: mongodb
app: shopzen
component: mongodb
{{- end }}

{{/* MongoDB connection URI */}}
{{- define "shopzen.mongodbUri" -}}
{{- if .Values.secrets.mongodbUri }}
{{- .Values.secrets.mongodbUri }}
{{- else }}
{{- printf "mongodb://%s:%s@%s-svc:%v/%s?authSource=admin" .Values.mongodb.auth.rootUsername .Values.mongodb.auth.rootPassword .Values.mongodb.name (.Values.mongodb.service.port | int) .Values.mongodb.auth.database }}
{{- end }}
{{- end }}

{{/* Namespace */}}
{{- define "shopzen.namespace" -}}
{{- .Values.namespace | default "shopzen" }}
{{- end }}
