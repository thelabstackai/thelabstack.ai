/**
 * kubectl command reference data. Same shape as linux-commands: each example is [command, what it does],
 * and a third element `true` marks a command that deletes or disrupts something, which the page highlights.
 * Examples use `web` as the app, `dev` as the namespace and busybox/curl images for throwaway pods.
 */
import type { Command } from './linux-commands';

export const CATEGORIES: [string, string][] = [
  ['ctx', 'Contexts & config'],
  ['view', 'Viewing resources'],
  ['apply', 'Creating & applying'],
  ['deploy', 'Deployments & scaling'],
  ['debug', 'Logs & debugging'],
  ['net', 'Networking'],
  ['cfg', 'ConfigMaps & Secrets'],
  ['storage', 'Storage'],
  ['jobs', 'Jobs & CronJobs'],
  ['nodes', 'Nodes & cluster'],
  ['rbac', 'Access control'],
  ['meta', 'Labels & namespaces'],
];

export const COMMANDS: Command[] = [
  // contexts & config
  { name: 'kubectl config', cat: 'ctx', desc: 'See and switch clusters, users and default namespaces in your kubeconfig.', aka: 'kubeconfig context switch cluster', ex: [
    ['kubectl config get-contexts', 'List contexts; * marks the current one'],
    ['kubectl config current-context', 'Show which cluster you are talking to'],
    ['kubectl config use-context prod-cluster', 'Switch to another cluster'],
    ['kubectl config set-context --current --namespace=dev', 'Make dev the default namespace, so you can drop -n dev'],
    ['kubectl config view --minify', 'Show only the settings for the current context'],
    ['KUBECONFIG=~/.kube/config:~/new.yaml kubectl config view --flatten > merged.yaml', 'Merge two kubeconfig files into one'],
  ] },
  { name: 'kubectl cluster-info', cat: 'ctx', desc: 'Check the cluster is reachable and where its API server is.', ex: [
    ['kubectl cluster-info', 'API server and core service addresses'],
    ['kubectl version', 'Client and server versions (keep them within one minor version)'],
    ['kubectl get --raw="/readyz?verbose"', 'API server health checks one by one'],
  ] },
  { name: 'kubectl api-resources', cat: 'ctx', desc: 'List every resource type the cluster knows, with short names.', aka: 'crd types short names', ex: [
    ['kubectl api-resources', 'All types, short names (po, svc, deploy…) and API groups'],
    ['kubectl api-resources --namespaced=false', 'Cluster-wide types only'],
    ['kubectl api-resources --api-group=apps', 'Types in one API group'],
    ['kubectl get crd', 'Custom resource definitions installed by operators'],
  ] },
  { name: 'kubectl explain', cat: 'ctx', desc: 'Built-in docs for any field of any resource.', aka: 'documentation schema fields', ex: [
    ['kubectl explain deployment.spec.strategy', 'What a field does and what it accepts'],
    ['kubectl explain pod.spec.containers --recursive', 'Every nested field name at once'],
  ] },

  // viewing
  { name: 'kubectl get', cat: 'view', desc: 'List resources. Add -o to change the output format.', aka: 'list show pods', ex: [
    ['kubectl get pods', 'Pods in the current namespace'],
    ['kubectl get pods -A', 'Pods in every namespace'],
    ['kubectl get pods -o wide', 'Also show pod IP and node'],
    ['kubectl get pods -w', 'Keep watching for changes'],
    ['kubectl get deploy,svc,ing -n dev', 'Several types at once'],
    ['kubectl get all -n dev', 'Common workload types in a namespace (not ConfigMaps, Secrets or Ingresses)'],
    ['kubectl get pods --sort-by=.metadata.creationTimestamp', 'Oldest first'],
  ] },
  { name: 'kubectl get -o', cat: 'view', desc: 'Pull exact fields out of resources for scripts.', aka: 'output jsonpath yaml json custom-columns', ex: [
    ['kubectl get deploy web -o yaml', 'The full object as YAML'],
    ["kubectl get pods -o jsonpath='{.items[*].metadata.name}'", 'Just the pod names'],
    ["kubectl get pods -o jsonpath='{range .items[*]}{.metadata.name}{\"\\t\"}{.status.phase}{\"\\n\"}{end}'", 'Name and phase, one per line'],
    ['kubectl get pods -o custom-columns=NAME:.metadata.name,NODE:.spec.nodeName,IP:.status.podIP', 'Your own table columns'],
    ['kubectl get pods -o name', 'pod/name lines, handy for piping into other commands'],
  ] },
  { name: 'kubectl get -l', cat: 'view', desc: 'Narrow lists by label or by field.', aka: 'selector filter label field', ex: [
    ['kubectl get pods -l app=web', 'Pods with a label'],
    ["kubectl get pods -l 'env in (staging,prod),tier!=cache'", 'Set-based label selectors'],
    ['kubectl get pods --show-labels', 'Show every label'],
    ['kubectl get pods --field-selector=status.phase!=Running', 'Pods that are not running'],
    ['kubectl get pods -A --field-selector=spec.nodeName=worker-1', 'Everything on one node'],
  ] },
  { name: 'kubectl describe', cat: 'view', desc: 'Detailed state of a resource, including recent events at the bottom: the first stop when something is wrong.', ex: [
    ['kubectl describe pod web-7d9f8-abcde', 'Why a pod is Pending, crashing or failing probes'],
    ['kubectl describe deploy web', 'Replicas, strategy and rollout conditions'],
    ['kubectl describe node worker-1', 'Capacity, allocated resources, taints and conditions'],
  ] },

  // apply / create
  { name: 'kubectl apply', cat: 'apply', desc: 'Create or update resources from YAML. The everyday way to deploy.', aka: 'deploy manifest yaml kustomize', ex: [
    ['kubectl apply -f app.yaml', 'Apply one file'],
    ['kubectl apply -f k8s/', 'Every file in a folder'],
    ['kubectl apply -k overlays/prod', 'A Kustomize overlay'],
    ['kubectl apply -f https://example.com/manifest.yaml', 'Straight from a URL (read it first)'],
    ['kubectl apply --server-side -f crds.yaml', 'Server-side apply, needed for very large objects like some CRDs'],
  ] },
  { name: 'kubectl diff', cat: 'apply', desc: 'Preview what apply would change, without changing anything.', aka: 'preview plan dry run', ex: [
    ['kubectl diff -f app.yaml', 'Show changes against the live cluster'],
    ['kubectl apply -f app.yaml --dry-run=server', 'Let the API server validate it without saving'],
  ] },
  { name: 'kubectl create', cat: 'apply', desc: 'Create resources from flags. With --dry-run it writes starter YAML for you.', aka: 'generate scaffold template yaml', ex: [
    ['kubectl create deployment web --image=nginx:1.27 --replicas=3', 'A deployment in one line'],
    ['kubectl create deployment web --image=nginx:1.27 --dry-run=client -o yaml > web.yaml', 'Generate YAML to edit instead of creating it'],
    ['kubectl create namespace dev', 'A namespace'],
    ['kubectl create -f app.yaml', 'Create from a file (fails if it already exists; apply does not)'],
  ] },
  { name: 'kubectl run', cat: 'apply', desc: 'Start a single pod, usually a throwaway one for testing.', aka: 'temporary pod shell test', ex: [
    ['kubectl run tmp --rm -it --image=busybox:1.36 --restart=Never -- sh', 'A shell in a temporary pod, removed when you exit'],
    ['kubectl run web --image=nginx:1.27 --port=80', 'A single pod (not managed by a deployment)'],
  ] },
  { name: 'kubectl edit', cat: 'apply', desc: 'Open a live resource in your editor and save to apply.', ex: [
    ['kubectl edit deploy web', 'Edit in $EDITOR (vi by default)'],
    ['KUBE_EDITOR="code --wait" kubectl edit cm web-config', 'Edit in VS Code'],
  ] },
  { name: 'kubectl patch', cat: 'apply', desc: 'Change a few fields of a live resource from the command line.', ex: [
    ['kubectl patch deploy web -p \'{"spec":{"replicas":3}}\'', 'Merge a small change'],
    ['kubectl patch deploy web --type=json -p \'[{"op":"remove","path":"/spec/template/spec/containers/0/args"}]\'', 'JSON patch: remove a field'],
    ['kubectl patch svc web -p \'{"spec":{"type":"LoadBalancer"}}\'', 'Turn a service into a load balancer'],
  ] },
  { name: 'kubectl delete', cat: 'apply', desc: 'Delete resources. Deployments recreate deleted pods; most other deletes are permanent.', aka: 'remove', ex: [
    ['kubectl delete pod web-7d9f8-abcde', 'Delete a pod; its deployment starts a fresh one', true],
    ['kubectl delete -f app.yaml', 'Delete everything defined in a file', true],
    ['kubectl delete pods -l app=web', 'Delete by label', true],
    ['kubectl delete pods -A --field-selector=status.phase=Failed', 'Clean up failed pods everywhere', true],
    ['kubectl delete pod web-7d9f8-abcde --grace-period=0 --force', 'Force-remove a pod stuck in Terminating; it may still be running on the node', true],
  ] },

  // deployments
  { name: 'kubectl rollout', cat: 'deploy', desc: 'Follow, pause, restart and undo deployments.', aka: 'rollback restart redeploy undo', ex: [
    ['kubectl rollout status deploy/web', 'Wait until the new version is fully rolled out'],
    ['kubectl rollout restart deploy/web', 'Restart all pods gradually, e.g. to pick up a changed Secret'],
    ['kubectl rollout history deploy/web', 'Past revisions'],
    ['kubectl rollout undo deploy/web', 'Roll back to the previous revision'],
    ['kubectl rollout undo deploy/web --to-revision=3', 'Roll back to a specific revision'],
    ['kubectl rollout pause deploy/web', 'Hold changes so several edits roll out together (resume to continue)'],
  ] },
  { name: 'kubectl set', cat: 'deploy', desc: 'Change image, environment or resources of a deployment, which triggers a rollout.', aka: 'image env update upgrade resources', ex: [
    ['kubectl set image deploy/web web=nginx:1.27.3', 'Deploy a new image version (container name = image)'],
    ['kubectl set env deploy/web LOG_LEVEL=debug', 'Add or change an environment variable'],
    ['kubectl set env deploy/web LOG_LEVEL-', 'Remove one'],
    ['kubectl set env deploy/web --from=configmap/web-config', 'Load every key of a ConfigMap'],
    ['kubectl set env deploy/web --list', 'Show the current variables'],
    ['kubectl set resources deploy/web --requests=cpu=100m,memory=256Mi --limits=memory=512Mi', 'Set CPU and memory requests and limits'],
  ] },
  { name: 'kubectl scale', cat: 'deploy', desc: 'Change how many replicas run.', ex: [
    ['kubectl scale deploy/web --replicas=5', 'Run 5 pods'],
    ['kubectl scale deploy/web --replicas=0', 'Stop the app without deleting it', true],
    ['kubectl scale statefulset/db --replicas=3', 'Works for StatefulSets too'],
  ] },
  { name: 'kubectl autoscale', cat: 'deploy', desc: 'Add a HorizontalPodAutoscaler. Needs metrics-server.', aka: 'hpa autoscaling', ex: [
    ['kubectl autoscale deploy/web --min=2 --max=10 --cpu-percent=70', 'Scale between 2 and 10 pods to keep CPU near 70%'],
    ['kubectl get hpa -w', 'Watch current versus target usage'],
  ] },
  { name: 'kubectl wait', cat: 'deploy', desc: 'Block until a condition is true. Useful in CI scripts.', ex: [
    ['kubectl wait --for=condition=Ready pod -l app=web --timeout=120s', 'Until every web pod is ready'],
    ['kubectl wait --for=condition=complete job/migrate --timeout=10m', 'Until a job finishes'],
    ['kubectl wait --for=delete pod/web-7d9f8-abcde --timeout=60s', 'Until a pod is gone'],
  ] },

  // debugging
  { name: 'kubectl logs', cat: 'debug', desc: 'Read container output.', aka: 'log output stdout crash', ex: [
    ['kubectl logs web-7d9f8-abcde', 'Logs of a pod'],
    ['kubectl logs -f deploy/web', 'Follow logs from one pod of a deployment'],
    ['kubectl logs web-7d9f8-abcde --previous', 'Logs from before the last crash (CrashLoopBackOff)'],
    ['kubectl logs web-7d9f8-abcde -c sidecar', 'A specific container in the pod'],
    ['kubectl logs -l app=web --all-containers --prefix --since=1h', 'Last hour from every matching pod, labelled'],
    ['kubectl logs web-7d9f8-abcde --tail=100 --timestamps', 'Last 100 lines with times'],
  ] },
  { name: 'kubectl exec', cat: 'debug', desc: 'Run a command inside a running container.', aka: 'shell ssh bash enter container', ex: [
    ['kubectl exec -it web-7d9f8-abcde -- sh', 'Open a shell (use bash if the image has it)'],
    ['kubectl exec -it deploy/web -c web -- bash', 'Shell into a deployment\'s pod, choosing the container'],
    ['kubectl exec deploy/web -- env', 'Run one command and print its output'],
  ] },
  { name: 'kubectl debug', cat: 'debug', desc: 'Attach a debugging container to a pod or node, even when the image has no shell.', aka: 'ephemeral container troubleshoot distroless', ex: [
    ['kubectl debug -it web-7d9f8-abcde --image=busybox:1.36 --target=web', 'Add a busybox container that sees the app\'s processes'],
    ['kubectl debug web-7d9f8-abcde -it --copy-to=web-debug --container=web -- sh', 'Debug a copy of the pod with a shell as its command'],
    ['kubectl debug node/worker-1 -it --image=busybox:1.36', 'A shell on a node; its files are under /host'],
  ] },
  { name: 'kubectl port-forward', cat: 'debug', desc: 'Reach a pod or service from your own machine without exposing it.', aka: 'tunnel localhost access', ex: [
    ['kubectl port-forward svc/web 8080:80', 'Open http://localhost:8080 to reach the service'],
    ['kubectl port-forward pod/db-0 5432', 'Connect a local database client'],
    ['kubectl port-forward --address 0.0.0.0 svc/web 8080:80', 'Let other machines on your network use the tunnel'],
  ] },
  { name: 'kubectl cp', cat: 'debug', desc: 'Copy files to or from a container. The image must contain tar.', aka: 'copy download upload file', ex: [
    ['kubectl cp web-7d9f8-abcde:/var/log/app.log ./app.log', 'Download a file'],
    ['kubectl cp ./config.json web-7d9f8-abcde:/tmp/config.json -c web', 'Upload into a specific container'],
  ] },
  { name: 'kubectl events', cat: 'debug', desc: 'What the cluster did and why: scheduling, pulls, probe failures, kills.', aka: 'warnings errors oomkilled', ex: [
    ['kubectl get events --sort-by=.lastTimestamp', 'Recent events in the namespace, newest last'],
    ['kubectl events --for pod/web-7d9f8-abcde', 'Events for one object'],
    ['kubectl events -A --types=Warning', 'Only warnings, everywhere'],
  ] },
  { name: 'kubectl top', cat: 'debug', desc: 'Live CPU and memory use. Needs metrics-server.', aka: 'cpu memory usage metrics', ex: [
    ['kubectl top pods --sort-by=memory', 'Hungriest pods first'],
    ['kubectl top pod web-7d9f8-abcde --containers', 'Per container'],
    ['kubectl top nodes', 'Per node'],
  ] },

  // networking
  { name: 'kubectl expose', cat: 'net', desc: 'Create a Service in front of a deployment or pod.', aka: 'service clusterip nodeport loadbalancer', ex: [
    ['kubectl expose deploy/web --port=80 --target-port=8080', 'ClusterIP service on port 80 sending to container port 8080'],
    ['kubectl expose deploy/web --type=NodePort --port=80', 'Reachable on every node\'s IP at a high port'],
    ['kubectl expose deploy/web --type=LoadBalancer --port=80', 'Ask the cloud for an external load balancer'],
  ] },
  { name: 'kubectl get svc', cat: 'net', desc: 'Check services and which pods they actually send traffic to.', aka: 'service endpoints ingress', ex: [
    ['kubectl get svc,endpointslices -n dev', 'Services and their backing pod IPs'],
    ['kubectl get endpointslices -l kubernetes.io/service-name=web', 'Empty means the service selector matches no ready pods'],
    ['kubectl get ingress -A', 'Ingresses, hosts and addresses'],
    ['kubectl get networkpolicy -n dev', 'Policies that may be blocking traffic'],
  ] },
  { name: 'in-cluster tests', cat: 'net', desc: 'Test DNS and HTTP from inside the cluster with a throwaway pod.', aka: 'dns nslookup curl connectivity', ex: [
    ['kubectl run dns --rm -it --image=busybox:1.36 --restart=Never -- nslookup web.dev.svc.cluster.local', 'Does the service name resolve?'],
    ['kubectl run curl --rm -it --image=curlimages/curl --restart=Never -- curl -sv http://web.dev', 'Can a pod reach the service?'],
  ] },
  { name: 'kubectl proxy', cat: 'net', desc: 'Open the Kubernetes API on localhost, using your credentials.', ex: [
    ['kubectl proxy --port=8001', 'Then curl http://localhost:8001/api/v1/namespaces'],
  ] },

  // config & secrets
  { name: 'kubectl create configmap', cat: 'cfg', desc: 'Store non-secret settings.', aka: 'config settings env', ex: [
    ['kubectl create configmap web-config --from-literal=MODE=prod --from-literal=WORKERS=4', 'From key=value pairs'],
    ['kubectl create configmap web-config --from-file=config.yaml', 'From a file (key = file name)'],
    ['kubectl create configmap web-config --from-env-file=app.env', 'From a .env file'],
    ['kubectl create configmap web-config --from-file=config.yaml --dry-run=client -o yaml | kubectl apply -f -', 'Update an existing one from the file'],
  ] },
  { name: 'kubectl create secret', cat: 'cfg', desc: 'Store passwords, keys and certificates. Values are base64-encoded, not encrypted, unless the cluster encrypts them at rest.', aka: 'password token tls certificate registry credentials', ex: [
    ['kubectl create secret generic db --from-literal=password=\'s3cr3t\'', 'A simple secret (the value stays in your shell history)'],
    ['kubectl create secret generic db --from-env-file=db.env', 'From a file, keeping it out of history'],
    ['kubectl create secret tls web-tls --cert=tls.crt --key=tls.key', 'A TLS certificate for an Ingress'],
    ['kubectl create secret docker-registry regcred --docker-server=ghcr.io --docker-username=me --docker-password=$TOKEN', 'Credentials to pull from a private registry'],
  ] },
  { name: 'read a secret', cat: 'cfg', desc: 'Decode a stored secret value.', aka: 'decode base64 show password', ex: [
    ["kubectl get secret db -o jsonpath='{.data.password}' | base64 -d", 'Print one value'],
    ["kubectl get secret db -o go-template='{{range $k,$v := .data}}{{$k}}={{$v | base64decode}}{{\"\\n\"}}{{end}}'", 'Print every key and value'],
  ] },

  // storage
  { name: 'kubectl get pvc', cat: 'storage', desc: 'Persistent volumes, claims and storage classes.', aka: 'pv volume disk storageclass', ex: [
    ['kubectl get pvc -n dev', 'Claims and whether they are Bound'],
    ['kubectl get pv', 'Volumes, their reclaim policy and which claim uses them'],
    ['kubectl get storageclass', 'Available classes; (default) is used when none is named'],
    ['kubectl describe pvc data-db-0', 'Why a claim is stuck in Pending'],
  ] },
  { name: 'resize a volume', cat: 'storage', desc: 'Grow a claim, if its storage class allows expansion. Volumes cannot shrink.', aka: 'expand grow pvc size', ex: [
    ['kubectl patch pvc data-db-0 -p \'{"spec":{"resources":{"requests":{"storage":"20Gi"}}}}\'', 'Ask for 20Gi'],
    ["kubectl get storageclass -o custom-columns=NAME:.metadata.name,EXPAND:.allowVolumeExpansion", 'Which classes can be expanded'],
  ] },

  // jobs
  { name: 'kubectl create job', cat: 'jobs', desc: 'Run something to completion once.', aka: 'batch task one-off migration', ex: [
    ['kubectl create job hello --image=busybox:1.36 -- echo "hello"', 'A one-off job'],
    ['kubectl create job backup-manual --from=cronjob/backup', 'Run a CronJob right now'],
    ['kubectl logs job/hello', 'Its output'],
  ] },
  { name: 'kubectl create cronjob', cat: 'jobs', desc: 'Run a job on a schedule (cron syntax, in the cluster\'s time zone unless timeZone is set).', aka: 'schedule periodic', ex: [
    ['kubectl create cronjob backup --image=busybox:1.36 --schedule="0 2 * * *" -- /bin/sh -c "date"', 'Every day at 02:00'],
    ['kubectl get cronjobs', 'Schedules and last run times'],
    ['kubectl patch cronjob backup -p \'{"spec":{"suspend":true}}\'', 'Pause it (false resumes)'],
  ] },

  // nodes
  { name: 'kubectl get nodes', cat: 'nodes', desc: 'Nodes, their roles, versions and health.', aka: 'workers machines', ex: [
    ['kubectl get nodes -o wide', 'With IPs, OS and container runtime'],
    ['kubectl get nodes --show-labels', 'Labels, e.g. zone and instance type'],
    ["kubectl get nodes -o custom-columns=NAME:.metadata.name,TAINTS:.spec.taints[*].key", 'Taints at a glance'],
  ] },
  { name: 'kubectl drain', cat: 'nodes', desc: 'Safely empty a node for maintenance: cordon, then evict its pods.', aka: 'cordon uncordon maintenance evict', ex: [
    ['kubectl cordon worker-1', 'Stop new pods being scheduled there'],
    ['kubectl drain worker-1 --ignore-daemonsets --delete-emptydir-data', 'Move pods off; emptyDir data on the node is lost', true],
    ['kubectl uncordon worker-1', 'Allow scheduling again after maintenance'],
  ] },
  { name: 'kubectl taint', cat: 'nodes', desc: 'Keep pods off a node unless they tolerate the taint.', aka: 'toleration dedicated', ex: [
    ['kubectl taint nodes worker-gpu dedicated=gpu:NoSchedule', 'Reserve a node for pods that tolerate dedicated=gpu'],
    ['kubectl taint nodes worker-gpu dedicated=gpu:NoSchedule-', 'Remove the taint'],
    ['kubectl label nodes worker-1 disktype=ssd', 'Label a node so nodeSelector can target it'],
  ] },

  // rbac
  { name: 'kubectl auth', cat: 'rbac', desc: 'Check who you are and what you are allowed to do.', aka: 'permission forbidden can-i whoami', ex: [
    ['kubectl auth whoami', 'Your user and groups as the cluster sees them'],
    ['kubectl auth can-i create deployments -n dev', 'yes or no'],
    ['kubectl auth can-i --list -n dev', 'Everything you can do in a namespace'],
    ['kubectl auth can-i get secrets -n dev --as=system:serviceaccount:dev:ci', 'Check a service account\'s permissions'],
  ] },
  { name: 'kubectl create role', cat: 'rbac', desc: 'Grant permissions with Roles and RoleBindings.', aka: 'rbac rolebinding clusterrole permission grant', ex: [
    ['kubectl create serviceaccount ci -n dev', 'An identity for an app or pipeline'],
    ['kubectl create role pod-reader --verb=get,list,watch --resource=pods -n dev', 'A role that can read pods'],
    ['kubectl create rolebinding ci-pod-reader --role=pod-reader --serviceaccount=dev:ci -n dev', 'Give that role to the service account'],
    ['kubectl create rolebinding alice-edit --clusterrole=edit --user=alice -n dev', 'Reuse the built-in edit role in one namespace'],
    ['kubectl create clusterrolebinding alice-admin --clusterrole=cluster-admin --user=alice', 'Full control of the whole cluster', true],
  ] },
  { name: 'kubectl create token', cat: 'rbac', desc: 'Issue a short-lived token for a service account.', aka: 'serviceaccount bearer', ex: [
    ['kubectl create token ci -n dev --duration=1h', 'A token valid for one hour'],
  ] },

  // labels & namespaces
  { name: 'kubectl label', cat: 'meta', desc: 'Add, change or remove labels.', aka: 'tag', ex: [
    ['kubectl label pod web-7d9f8-abcde env=prod', 'Add a label'],
    ['kubectl label pod web-7d9f8-abcde env=staging --overwrite', 'Change an existing one'],
    ['kubectl label pod web-7d9f8-abcde env-', 'Remove it'],
  ] },
  { name: 'kubectl annotate', cat: 'meta', desc: 'Attach notes and tool settings to resources.', ex: [
    ['kubectl annotate deploy web kubernetes.io/change-cause="upgrade to 1.27.3"', 'Shows up in rollout history'],
    ['kubectl annotate deploy web owner=team-a --overwrite', 'Set or replace a note'],
  ] },
  { name: 'kubectl namespace', cat: 'meta', desc: 'Create, list and remove namespaces.', aka: 'ns project', ex: [
    ['kubectl get ns', 'All namespaces'],
    ['kubectl create ns dev', 'Create one'],
    ['kubectl get all,cm,secret,ing,pvc -n dev', 'Roughly everything inside it'],
    ['kubectl delete ns dev', 'Delete the namespace and everything in it', true],
  ] },
];
