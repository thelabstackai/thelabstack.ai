/**
 * OpenShift `oc` command reference data, focused on what oc adds on top of kubectl (projects, builds,
 * routes, image streams, SCCs, cluster admin). Same shape as linux-commands; a third element `true`
 * marks a command that deletes or disrupts something. Examples use `web` as the app and `my-app` as the project.
 */
import type { Command } from './linux-commands';

export const CATEGORIES: [string, string][] = [
  ['login', 'Login & projects'],
  ['apps', 'Creating apps'],
  ['builds', 'Builds'],
  ['images', 'Images & registry'],
  ['deploy', 'Deployments'],
  ['routes', 'Routes & networking'],
  ['debug', 'Logs & debugging'],
  ['cfg', 'Config & secrets'],
  ['access', 'Users & permissions'],
  ['scc', 'Security (SCC)'],
  ['admin', 'Cluster admin'],
  ['nodes', 'Nodes & machines'],
  ['ops', 'Operators & templates'],
];

export const COMMANDS: Command[] = [
  // login & projects
  { name: 'oc login', cat: 'login', desc: 'Sign in to a cluster. Copy a ready-made command from the web console: your name → Copy login command.', aka: 'authenticate token connect sign in', ex: [
    ['oc login https://api.cluster.example.com:6443 -u developer', 'Log in with a username (prompts for the password)'],
    ['oc login --token=sha256~XXXX --server=https://api.cluster.example.com:6443', 'Log in with a token from the console'],
    ['oc logout', 'End the session and drop the token'],
  ] },
  { name: 'oc whoami', cat: 'login', desc: 'Who you are logged in as, and where.', aka: 'user console url server token', ex: [
    ['oc whoami', 'Your user name'],
    ['oc whoami --show-server', 'API server URL'],
    ['oc whoami --show-console', 'Web console URL'],
    ['oc whoami -t', 'Your current token, e.g. for curl or registry login'],
  ] },
  { name: 'oc project', cat: 'login', desc: 'Projects are OpenShift namespaces. oc remembers the one you are working in.', aka: 'namespace switch', ex: [
    ['oc projects', 'Projects you can see; * marks the current one'],
    ['oc project my-app', 'Switch to a project'],
    ['oc project', 'Show the current project'],
    ['oc new-project my-app --display-name="My App" --description="Team A web app"', 'Create a project and switch to it'],
    ['oc delete project my-app', 'Delete the project and everything in it', true],
  ] },
  { name: 'oc status', cat: 'login', desc: 'A readable overview of the current project: apps, services, routes and problems.', aka: 'overview summary health', ex: [
    ['oc status', 'What is running and how it connects'],
    ['oc status --suggest', 'Also list problems and how to fix them'],
  ] },

  // apps
  { name: 'oc new-app', cat: 'apps', desc: 'Create an app (Deployment, Service, and build if needed) from an image, Git repo or template.', aka: 'deploy create s2i source-to-image', ex: [
    ['oc new-app --image=quay.io/org/web:1.0 --name=web', 'Deploy an existing image'],
    ['oc new-app https://github.com/sclorg/nodejs-ex.git --name=web', 'Build from source with Source-to-Image; the language is detected'],
    ['oc new-app nodejs:18-ubi8~https://github.com/sclorg/nodejs-ex.git --name=web', 'Choose the builder image explicitly (builder~repo)'],
    ['oc new-app https://github.com/org/repo.git --context-dir=api --strategy=docker', 'Build a sub-folder using its Dockerfile'],
    ['oc new-app --image=quay.io/org/web:1.0 -e LOG_LEVEL=debug -l team=a', 'With environment variables and labels'],
    ['oc new-app --image=quay.io/org/web:1.0 -o yaml > web.yaml', 'Write the YAML instead of creating anything'],
  ] },
  { name: 'oc delete all -l', cat: 'apps', desc: 'Remove everything new-app created. new-app labels it all app=<name>.', aka: 'remove cleanup uninstall', ex: [
    ['oc get all -l app=web', 'See what belongs to the app first'],
    ['oc delete all -l app=web', 'Delete it (all does not include Secrets, ConfigMaps or PVCs)', true],
  ] },

  // builds
  { name: 'oc start-build', cat: 'builds', desc: 'Run a BuildConfig to produce a new image.', aka: 'build rebuild trigger', ex: [
    ['oc start-build web --follow', 'Build again from the configured source and stream the log'],
    ['oc start-build web --from-dir=. --follow', 'Build from your local folder instead of Git'],
    ['oc start-build web --from-file=target/app.jar', 'Upload a single file, e.g. a built JAR'],
    ['oc start-build web --commit=3f2a1bc --follow', 'Build a specific Git commit'],
  ] },
  { name: 'oc new-build', cat: 'builds', desc: 'Create a BuildConfig and ImageStream without deploying anything.', aka: 'buildconfig binary docker', ex: [
    ['oc new-build https://github.com/org/repo.git --name=web', 'Build from Git'],
    ['oc new-build --binary --strategy=docker --name=web', 'A build fed by local uploads (start-build --from-dir)'],
    ['oc new-build --binary --image=registry.access.redhat.com/ubi9/openjdk-17 --name=api', 'S2I build for uploaded Java artifacts'],
  ] },
  { name: 'oc get builds', cat: 'builds', desc: 'Follow, inspect and cancel builds.', aka: 'buildconfig bc logs cancel', ex: [
    ['oc get bc,builds', 'Build configs and their builds'],
    ['oc logs -f bc/web', 'Log of the latest build'],
    ['oc logs build/web-4', 'Log of a specific build'],
    ['oc cancel-build web-4', 'Stop a running build'],
    ['oc set build-secret --source bc/web git-creds', 'Use a secret to clone a private repo'],
  ] },

  // images
  { name: 'oc get is', cat: 'images', desc: 'Image streams: OpenShift\'s named pointers to image versions, which can trigger redeploys.', aka: 'imagestream imagestreamtag tags', ex: [
    ['oc get is', 'Image streams in the project'],
    ['oc describe is web', 'Tags and the exact image each points to'],
    ['oc get istag', 'Every tag of every stream'],
  ] },
  { name: 'oc tag', cat: 'images', desc: 'Point a tag at an image. Promoting between environments is just re-tagging.', aka: 'promote retag', ex: [
    ['oc tag web:latest web:prod', 'Promote the current latest to prod'],
    ['oc tag quay.io/org/web:1.2 web:1.2', 'Track an external image in a stream'],
    ['oc tag quay.io/org/web:1.2 web:1.2 --scheduled', 'Re-check the external image for updates periodically'],
    ['oc tag -d web:old', 'Remove a tag', true],
  ] },
  { name: 'oc import-image', cat: 'images', desc: 'Bring an external image\'s metadata into an image stream.', ex: [
    ['oc import-image web:1.2 --from=quay.io/org/web:1.2 --confirm', 'Create the stream and tag from a registry image'],
    ['oc import-image web --all', 'Refresh every tag from its source'],
  ] },
  { name: 'oc registry', cat: 'images', desc: 'Use the cluster\'s built-in image registry.', aka: 'internal registry push podman docker login', ex: [
    ['oc registry info', 'The registry address'],
    ['oc registry login', 'Log your local podman/docker in with your oc token'],
    ['oc get route default-route -n openshift-image-registry', 'The external route, if an admin exposed it'],
  ] },
  { name: 'oc image', cat: 'images', desc: 'Inspect and copy images between registries without pulling them locally.', aka: 'mirror copy skopeo inspect', ex: [
    ['oc image info quay.io/org/web:1.2', 'Digest, layers, OS and architecture'],
    ['oc image mirror quay.io/org/web:1.2 registry.internal.example.com/org/web:1.2', 'Copy an image to another registry'],
  ] },

  // deployments
  { name: 'oc rollout', cat: 'deploy', desc: 'Follow, restart and undo deployments, same as kubectl.', aka: 'rollback restart redeploy undo', ex: [
    ['oc rollout status deploy/web', 'Wait for the rollout to finish'],
    ['oc rollout restart deploy/web', 'Restart pods gradually'],
    ['oc rollout history deploy/web', 'Past revisions'],
    ['oc rollout undo deploy/web', 'Go back to the previous revision'],
  ] },
  { name: 'oc scale', cat: 'deploy', desc: 'Change replica counts, or add an autoscaler.', aka: 'replicas autoscale hpa', ex: [
    ['oc scale deploy/web --replicas=3', 'Run 3 pods'],
    ['oc scale deploy/web --replicas=0', 'Stop the app without deleting it', true],
    ['oc autoscale deploy/web --min=2 --max=10 --cpu-percent=75', 'Scale on CPU usage'],
  ] },
  { name: 'oc set env', cat: 'deploy', desc: 'Manage environment variables; changing them redeploys.', aka: 'environment variables', ex: [
    ['oc set env deploy/web LOG_LEVEL=debug', 'Add or change'],
    ['oc set env deploy/web LOG_LEVEL-', 'Remove'],
    ['oc set env deploy/web --from=secret/db-creds --prefix=DB_', 'Load every key of a secret, with a prefix'],
    ['oc set env deploy/web --list', 'Show current values'],
  ] },
  { name: 'oc set volume', cat: 'deploy', desc: 'Add storage, ConfigMaps or Secrets as mounted folders.', aka: 'pvc mount storage persistent', ex: [
    ['oc set volume deploy/web --add --name=data --type=pvc --claim-name=web-data --claim-size=1Gi --mount-path=/data', 'Create and mount a 1Gi persistent volume'],
    ['oc set volume deploy/web --add --type=configmap --configmap-name=web-config --mount-path=/etc/web', 'Mount a ConfigMap as files'],
    ['oc set volume deploy/web', 'List current volumes'],
    ['oc set volume deploy/web --remove --name=data', 'Unmount (the PVC and its data remain)'],
  ] },
  { name: 'oc set probe', cat: 'deploy', desc: 'Add health checks so OpenShift knows when a pod is ready or stuck.', aka: 'health readiness liveness', ex: [
    ['oc set probe deploy/web --readiness --get-url=http://:8080/healthz --initial-delay-seconds=5', 'Only send traffic once /healthz answers'],
    ['oc set probe deploy/web --liveness --open-tcp=8080', 'Restart the container if the port stops accepting connections'],
    ['oc set probe deploy/web --remove --readiness', 'Remove a probe'],
  ] },
  { name: 'oc set (image & resources)', cat: 'deploy', desc: 'Change the image, resources or image triggers.', aka: 'update upgrade cpu memory trigger', ex: [
    ['oc set image deploy/web web=quay.io/org/web:1.3', 'Deploy a new image'],
    ['oc set resources deploy/web --requests=cpu=100m,memory=256Mi --limits=memory=512Mi', 'CPU and memory requests and limits'],
    ['oc set triggers deploy/web --from-image=web:prod -c web', 'Redeploy automatically when the web:prod tag moves'],
  ] },

  // routes
  { name: 'oc expose', cat: 'routes', desc: 'Make a service reachable from outside the cluster with a Route.', aka: 'route public url hostname', ex: [
    ['oc expose svc/web', 'HTTP route on the default apps domain'],
    ['oc expose svc/web --hostname=web.apps.example.com', 'With your own hostname'],
    ["oc get route web -o jsonpath='{.spec.host}'", 'Print the URL host'],
  ] },
  { name: 'oc create route', cat: 'routes', desc: 'HTTPS routes. The router terminates or passes through TLS.', aka: 'tls https edge passthrough reencrypt certificate', ex: [
    ['oc create route edge web --service=web --insecure-policy=Redirect', 'HTTPS at the router, HTTP redirected to HTTPS'],
    ['oc create route edge web --service=web --hostname=web.example.com --cert=tls.crt --key=tls.key', 'Edge route with your own certificate'],
    ['oc create route passthrough db --service=db', 'Pass encrypted traffic straight to the pod'],
    ['oc create route reencrypt api --service=api --dest-ca-cert=service-ca.crt', 'Decrypt at the router, re-encrypt to the pod'],
  ] },
  { name: 'oc set route-backends', cat: 'routes', desc: 'Split traffic between services for A/B or canary releases.', aka: 'canary ab split weight', ex: [
    ['oc set route-backends web web-v1=90 web-v2=10', 'Send 10% of traffic to v2'],
    ['oc set route-backends web --adjust web-v2=+10%', 'Shift another 10% to v2'],
    ['oc set route-backends web', 'Show current weights'],
  ] },
  { name: 'oc get route', cat: 'routes', desc: 'Routes, services and network policies.', aka: 'ingress networkpolicy svc', ex: [
    ['oc get route,svc', 'Routes and the services behind them'],
    ['oc get route -A', 'Routes in every project'],
    ['oc get networkpolicy', 'Policies that may block traffic between projects'],
    ['oc get ingresscontroller -n openshift-ingress-operator', 'Router settings (cluster admin)'],
  ] },
  { name: 'oc port-forward', cat: 'routes', desc: 'Reach a pod or service from your machine without a route.', aka: 'tunnel localhost', ex: [
    ['oc port-forward svc/db 5432:5432', 'Connect a local client to the database'],
    ['oc port-forward deploy/web 8080', 'Open http://localhost:8080'],
  ] },

  // debugging
  { name: 'oc logs', cat: 'debug', desc: 'Container, build and deployment logs.', aka: 'log output crash', ex: [
    ['oc logs -f deploy/web', 'Follow the app\'s logs'],
    ['oc logs web-6b9c7-abcde --previous', 'Logs from before the last crash'],
    ['oc logs web-6b9c7-abcde -c sidecar', 'A specific container'],
    ['oc logs -l app=web --all-containers --since=1h', 'Last hour from every matching pod'],
  ] },
  { name: 'oc rsh', cat: 'debug', desc: 'Open a remote shell in a running container.', aka: 'shell ssh exec bash', ex: [
    ['oc rsh deploy/web', 'Shell into a pod of the deployment'],
    ['oc rsh -c sidecar web-6b9c7-abcde', 'A specific container'],
    ['oc exec deploy/web -- env', 'Run one command without a shell'],
  ] },
  { name: 'oc debug', cat: 'debug', desc: 'Start a copy of a pod (or a node shell) for troubleshooting, without disturbing the original.', aka: 'troubleshoot crashloop node shell', ex: [
    ['oc debug deploy/web', 'A shell in a copy of the app\'s pod, even if the app crashes on start'],
    ['oc debug deploy/web --as-root', 'The same, as root (needs permission to run as any user)'],
    ['oc debug deploy/web -- env', 'Run one command in the copy'],
    ['oc debug node/worker-0', 'A shell on a node; run chroot /host to use its tools (cluster admin)'],
  ] },
  { name: 'oc rsync', cat: 'debug', desc: 'Copy folders to or from a container.', aka: 'copy cp upload download files', ex: [
    ['oc rsync ./site/ web-6b9c7-abcde:/opt/app-root/src/', 'Upload a folder'],
    ['oc rsync web-6b9c7-abcde:/var/log/app ./logs', 'Download a folder'],
    ['oc rsync ./src/ web-6b9c7-abcde:/opt/app-root/src/ --watch', 'Keep syncing as files change, for quick dev loops'],
    ['oc cp web-6b9c7-abcde:/tmp/dump.sql ./dump.sql', 'Copy a single file'],
  ] },
  { name: 'oc get events', cat: 'debug', desc: 'What happened and why: scheduling, image pulls, probe failures, quota errors.', aka: 'warnings errors', ex: [
    ['oc get events --sort-by=.lastTimestamp', 'Recent events, newest last'],
    ['oc get events --field-selector type=Warning', 'Warnings only'],
    ['oc describe pod web-6b9c7-abcde', 'Events and state for one pod'],
  ] },
  { name: 'oc adm top', cat: 'debug', desc: 'Live CPU and memory use.', aka: 'cpu memory usage metrics', ex: [
    ['oc adm top pods', 'Per pod in the project'],
    ['oc adm top pods --containers', 'Per container'],
    ['oc adm top nodes', 'Per node (cluster admin)'],
  ] },

  // config & secrets
  { name: 'oc create secret', cat: 'cfg', desc: 'Store passwords, keys, registry and Git credentials.', aka: 'password token pull secret', ex: [
    ['oc create secret generic db-creds --from-literal=user=app --from-literal=password=\'s3cr3t\'', 'Key/value secret'],
    ['oc create secret docker-registry regcred --docker-server=quay.io --docker-username=me --docker-password=$TOKEN', 'Registry credentials'],
    ['oc secrets link default regcred --for=pull', 'Let pods in the project pull with them'],
    ['oc create secret generic git-creds --from-file=ssh-privatekey=$HOME/.ssh/id_ed25519 --type=kubernetes.io/ssh-auth', 'SSH key for private Git builds'],
  ] },
  { name: 'oc extract', cat: 'cfg', desc: 'Read secrets and ConfigMaps as plain text or files.', aka: 'decode show password', ex: [
    ['oc extract secret/db-creds --to=-', 'Print every key, decoded'],
    ['oc extract secret/db-creds --keys=password --to=-', 'Just one key'],
    ['oc extract cm/web-config --to=./config --confirm', 'Write each key to a file'],
  ] },
  { name: 'oc set data', cat: 'cfg', desc: 'Update keys in an existing secret or ConfigMap.', aka: 'update change rotate', ex: [
    ['oc set data secret/db-creds password=\'n3w-s3cr3t\'', 'Change a value'],
    ['oc set data cm/web-config --from-file=config.yaml', 'Replace a key from a file'],
    ['oc set data secret/db-creds password-', 'Remove a key'],
  ] },
  { name: 'oc create configmap', cat: 'cfg', desc: 'Store non-secret settings.', aka: 'config settings', ex: [
    ['oc create configmap web-config --from-file=config.yaml --from-literal=MODE=prod', 'From a file and a value'],
    ['oc get cm web-config -o yaml', 'See what it contains'],
  ] },

  // access
  { name: 'oc adm policy (roles)', cat: 'access', desc: 'Give users, groups and service accounts roles in a project or the cluster.', aka: 'rbac permission grant admin edit view rolebinding', ex: [
    ['oc adm policy add-role-to-user edit alice -n my-app', 'Alice can change things in my-app'],
    ['oc adm policy add-role-to-group view qa-team -n my-app', 'A group gets read-only access'],
    ['oc adm policy add-role-to-user view -z ci -n my-app', 'A service account (-z) gets read access'],
    ['oc adm policy remove-role-from-user edit alice -n my-app', 'Take a role away'],
    ['oc adm policy add-cluster-role-to-user cluster-admin alice', 'Full control of the whole cluster', true],
  ] },
  { name: 'oc auth can-i', cat: 'access', desc: 'Check what you or someone else is allowed to do.', aka: 'permission forbidden who-can', ex: [
    ['oc auth can-i create deployments -n my-app', 'yes or no for you'],
    ['oc auth can-i --list -n my-app', 'Everything you can do there'],
    ['oc adm policy who-can delete pods -n my-app', 'Who is allowed to do something'],
    ['oc get rolebindings -n my-app -o wide', 'Bindings in a project and who they apply to'],
  ] },
  { name: 'oc get users', cat: 'access', desc: 'Users, groups and service accounts.', aka: 'groups identities serviceaccount', ex: [
    ['oc get users', 'Users who have logged in at least once'],
    ['oc get groups', 'Groups and their members'],
    ['oc adm groups new qa-team alice bob', 'Create a group'],
    ['oc adm groups add-users qa-team carol', 'Add a member'],
    ['oc create sa ci && oc create token ci --duration=1h', 'A service account and a one-hour token for it'],
  ] },

  // scc
  { name: 'oc get scc', cat: 'scc', desc: 'Security Context Constraints decide what pods may do: which user IDs, host access, privileges.', aka: 'security context constraints restricted anyuid privileged', ex: [
    ['oc get scc', 'All SCCs; most pods get restricted-v2'],
    ["oc get pod web-6b9c7-abcde -o jsonpath='{.metadata.annotations.openshift\\.io/scc}'", 'Which SCC a pod was admitted with'],
    ['oc describe scc restricted-v2', 'What an SCC allows'],
  ] },
  { name: 'oc adm policy (SCC)', cat: 'scc', desc: 'Let a workload run with more privileges. Prefer fixing the image to run as any user.', aka: 'anyuid root privileged permission denied', ex: [
    ['oc adm policy scc-subject-review -f deploy.yaml', 'Which SCC a manifest would get, before applying it'],
    ['oc create sa legacy-app && oc set sa deploy/web legacy-app', 'Give the app its own service account first'],
    ['oc adm policy add-scc-to-user anyuid -z legacy-app -n my-app', 'Allow that account to run as any user ID, including root', true],
    ['oc adm policy remove-scc-from-user anyuid -z legacy-app -n my-app', 'Take it back'],
  ] },

  // cluster admin
  { name: 'oc get clusterversion', cat: 'admin', desc: 'Cluster version, update channel and upgrade status.', aka: 'version upgrade update channel', ex: [
    ['oc get clusterversion', 'Current version and whether an update is in progress'],
    ['oc adm upgrade', 'Available updates for the current channel'],
    ['oc adm upgrade channel stable-4.17', 'Switch update channel (needs a matching version)'],
    ['oc adm upgrade --to-latest=true', 'Start updating the cluster', true],
  ] },
  { name: 'oc get co', cat: 'admin', desc: 'Cluster operators run the platform itself. All should be Available, none Degraded.', aka: 'clusteroperators health degraded', ex: [
    ['oc get co', 'Health of every platform component'],
    ['oc describe co authentication', 'Why one is degraded'],
    ['oc get pods -n openshift-authentication', 'Look at its pods'],
  ] },
  { name: 'oc adm must-gather', cat: 'admin', desc: 'Collect cluster diagnostics for Red Hat support or your own analysis.', aka: 'support case diagnostics inspect', ex: [
    ['oc adm must-gather', 'Full diagnostic bundle into a local folder'],
    ['oc adm must-gather --dest-dir=./mg -- /usr/bin/gather_audit_logs', 'Audit logs only'],
    ['oc adm inspect ns/my-app --dest-dir=./inspect', 'Just one project'],
  ] },
  { name: 'oc get csr', cat: 'admin', desc: 'Certificate requests, e.g. from new nodes joining the cluster.', aka: 'certificate approve node join', ex: [
    ['oc get csr', 'Pending requests'],
    ['oc adm certificate approve csr-abcde', 'Approve one (check it came from a node you added)'],
  ] },
  { name: 'oc adm prune', cat: 'admin', desc: 'Remove old builds, deployments and images to free space. Without --confirm it only reports.', aka: 'cleanup garbage disk space', ex: [
    ['oc adm prune builds --keep-complete=5', 'Dry run: which old builds would go'],
    ['oc adm prune builds --keep-complete=5 --confirm', 'Actually delete them', true],
    ['oc adm prune images --keep-tag-revisions=3 --keep-younger-than=60m --confirm', 'Delete unused registry images', true],
  ] },

  // nodes & machines
  { name: 'oc get nodes', cat: 'nodes', desc: 'Nodes, roles and health.', aka: 'workers masters control plane', ex: [
    ['oc get nodes -o wide', 'With IPs, OS and version'],
    ['oc get nodes -l node-role.kubernetes.io/worker', 'Only workers'],
    ['oc adm node-logs worker-0 -u kubelet', 'A node\'s kubelet journal'],
  ] },
  { name: 'oc adm drain', cat: 'nodes', desc: 'Safely empty a node for maintenance.', aka: 'cordon uncordon maintenance evict', ex: [
    ['oc adm cordon worker-0', 'Stop scheduling new pods there'],
    ['oc adm drain worker-0 --ignore-daemonsets --delete-emptydir-data', 'Move pods off; emptyDir data on the node is lost', true],
    ['oc adm uncordon worker-0', 'Allow scheduling again'],
  ] },
  { name: 'oc get machinesets', cat: 'nodes', desc: 'On installer-provisioned clusters, machine sets create worker nodes for you.', aka: 'machine scale workers add nodes', ex: [
    ['oc get machinesets -n openshift-machine-api', 'Machine sets and their replica counts'],
    ['oc scale machineset cluster-abc-worker-a --replicas=3 -n openshift-machine-api', 'Add or remove workers in one zone'],
    ['oc get machines -n openshift-machine-api', 'Machines and the nodes they became'],
  ] },
  { name: 'oc get mcp', cat: 'nodes', desc: 'Machine config pools roll OS-level changes out to nodes, rebooting them one by one.', aka: 'machineconfig rhcos reboot', ex: [
    ['oc get mcp', 'Whether worker and master pools are updated or still updating'],
    ['oc get mc', 'The machine configs applied to nodes'],
  ] },

  // operators & templates
  { name: 'oc get csv', cat: 'ops', desc: 'Operators installed with OperatorHub (OLM) and their state.', aka: 'operator olm subscription installplan clusterserviceversion', ex: [
    ['oc get csv -n openshift-operators', 'Installed operators and whether they Succeeded'],
    ['oc get subscriptions -A', 'Which channel each operator follows'],
    ['oc get installplan -n openshift-operators', 'Pending installs and upgrades'],
    ['oc get packagemanifests -n openshift-marketplace | grep -i postgres', 'Find an operator in the catalog'],
  ] },
  { name: 'oc process', cat: 'ops', desc: 'Fill in a template\'s parameters and create the objects.', aka: 'template parameters', ex: [
    ['oc get templates -n openshift', 'Templates that ship with the cluster'],
    ['oc process --parameters -n openshift postgresql-persistent', 'Which parameters a template takes'],
    ['oc process -f template.yaml -p NAME=web -p REPLICAS=2 | oc apply -f -', 'Render a template and apply it'],
  ] },
];
