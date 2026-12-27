# OpenShift Deployment Debugging with `oc`

## List all pods

```bash
NS=your-namespace
APP=my-release-name    # your Helm release name

oc -n $NS get pods -o wide   #Lists all pods in the given namespace with extra details like their IP addresses and the nodes they are running on.
oc -n "$NS" get events --field-selector=type=Warning --sort-by='.lastTimestamp'


POD=$(oc -n $NS get pod -l app.kubernetes.io/instance=$APP -o name | head -1)
oc -n $NS describe $POD | sed -n '/Events:/,$p'
oc -n $NS logs $POD --all-containers=true --tail=200
oc -n $NS logs $POD -p --all-containers=true --tail=200
```

---

## List Deployments in the namespace

`oc -n "$NS" get deploy` - Shows all Deployments in $NS (name, desired/current/available replicas, age), so you can pick the target deployment. 

## Watch a specific deployment’s rollout

`oc -n "$NS" rollout status deploy/<deploy-name> --watch` - Streams rollout progress until it succeeds or fails (e.g., waits for pods to become Ready). Useful immediately after a Helm upgrade.






## 2. Helm-side checks

```bash
helm -n $NS status $APP
helm -n $NS get values $APP
helm -n $NS get manifest $APP | less
helm -n $NS get notes $APP

helm upgrade $APP ./chart -n $NS --dry-run --debug
helm template ./chart -n $NS --values values.yaml | kubectl -n $NS apply -f - --server-dry-run=client
```

> Pro tips: Use `--atomic`, `--timeout`, and `helm diff upgrade` for safer rollouts.

---

## 3. Diagnose by symptom

### A) Pod Pending / Unschedulable

```bash
oc -n $NS describe pod <pod>
oc describe node <node>
oc -n $NS get resourcequota
oc -n $NS top pod
oc top nodes
```

### B) ImagePullBackOff / ErrImagePull

```bash
oc -n $NS describe pod <pod>
oc -n $NS get secret | grep -i docker
oc -n $NS secrets link default <pull-secret> --for=pull
```

### C) CrashLoopBackOff

```bash
oc -n $NS logs <pod> --all-containers --tail=200
oc -n $NS logs <pod> -p --all-containers --tail=200
```

### D) Readiness/Liveness probe failing

```bash
oc -n $NS describe pod <pod>
```

### E) SCC/RBAC issues

```bash
oc -n $NS get sa\ noc -n $NS adm policy who-can use scc anyuid
oc -n $NS describe pod <pod>
```

### F) Networking / DNS / egress

```bash
oc -n $NS run netpod --image=registry.access.redhat.com/ubi9/ubi-minimal -it --rm -- bash
curl -v http://<service>.<ns>.svc.cluster.local:<port>/health
oc -n $NS get networkpolicy
oc -n $NS describe svc <svc>
oc -n $NS get endpoints <svc> -o wide
```

### G) Storage (PVC/PV)

```bash
oc -n $NS get pvc
oc -n $NS describe pvc <pvc>
oc get sc
```

---

## 4. Rollouts, history, and recovery

```bash
oc -n $NS get rs
oc -n $NS describe deploy/<deploy>

oc -n $NS rollout status deploy/<deploy>
oc -n $NS rollout history deploy/<deploy>
oc -n $NS rollout undo deploy/<deploy> --to-revision=<n>

helm -n $NS history $APP
helm -n $NS rollback $APP <REVISION>
```

---

## 5. Deeper shells with `oc debug`

```bash
oc -n $NS debug pod/<pod> --to-namespace=$NS
oc debug node/<node>
```

---

## 6. Cluster & namespace health snapshots

```bash
oc -n $NS get events --types=Warning --sort-by=.lastTimestamp | tail -50
oc adm top nodes
oc -n $NS top pods
oc adm must-gather
```

---

## 7. Helm + OpenShift gotchas

* Probes: confirm container vs service port
* SCC: prefer non-root, set `fsGroup`
* Routes vs Ingress: TLS settings matter
* SA: bind secrets and RBAC properly
* InitContainers: check dependencies + permissions

---

## 8. Compact debugging script

```bash
#!/usr/bin/env bash
set -euo pipefail
NS=${1:?Usage: $0 <namespace> [label-selector]}
SEL=${2:-app.kubernetes.io/instance}

oc -n "$NS" get pods --sort-by=.status.phase
oc -n "$NS" get events --types=Warning --sort-by=.lastTimestamp | tail -40

POD=$(oc -n "$NS" get pod -l "$SEL" -o name | head -1 || true)
if [ -n "$POD" ]; then
  oc -n "$NS" describe "$POD" | sed -n '/Events:/,$p'
  oc -n "$NS" logs "$POD" --all-containers --tail=200 || true
  oc -n "$NS" logs "$POD" -p --all-containers --tail=200 || true
fi
```

---

## 9. Two-week skill-building drills

* **Day 1–2**: Probes & rollouts
* **Day 3–4**: SCC & permissions
* **Day 5–6**: Image pulls
* **Day 7–8**: Networking
* **Day 9–10**: Storage
* **Day 11–12**: Helm validation
* **Day 13–14**: Must-gather & post-mortem

---

## 10. Personal checklist

1. Events (namespace warnings)
2. Describe pod + logs (+ previous)
3. Rollout status/history/undo
4. Image (name, policy, secret)
5. Probes (path, port, timings)
6. SCC/RBAC (runAsNonRoot, fsGroup)
7. Networking (Svc/Endpoints/NP)
8. Storage (PVC/SC)
9. Resources (limits, quotas)
10. Helm (diff, dry-run, render, atomic)
