# 📖 `clever k8s` command reference

> [!NOTE]
> 🧪 **Experimental**: This command may change or be removed in future versions.
> Enable with: `clever features enable k8s`

## ➡️ `clever k8s` <kbd>Since 4.3.0</kbd>

Manage Kubernetes clusters

```bash
clever k8s
```

## ➡️ `clever k8s activity` <kbd>Since 4.9.0</kbd>

Show recent events of a Kubernetes cluster: status changes, items and node lifecycle

```bash
clever k8s activity <cluster-id|cluster-name> [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`cluster-id\|cluster-name`|Kubernetes cluster ID or name|

### ⚙️ Options

|Name|Description|
|---|---|
|`-F`, `--format` `<format>`|Output format (human, json) (default: human)|
|`--limit` `<limit>`|Number of events to fetch (default: 50)|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|

## ➡️ `clever k8s create` <kbd>Since 4.3.0</kbd>

Create a Kubernetes cluster

```bash
clever k8s create <cluster-name> [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`cluster-name`|Kubernetes cluster name|

### ⚙️ Options

|Name|Description|
|---|---|
|`--cluster-version` `<cluster-version>`|Kubernetes version to deploy (e.g.: 1.36)|
|`--description` `<description>`|Free-form cluster description|
|`--flavor` `<flavor>`|Control plane flavor, of every component with DISTRIBUTED (default: the smallest one of the topology)|
|`-F`, `--format` `<format>`|Output format (human, json) (default: human)|
|`--max-cpu` `<vcpus\|none>`|Most vCPUs the worker nodes of the cluster may total, or "none" for no ceiling|
|`--max-ram` `<gb\|none>`|Most RAM, in GB (10^9 bytes), the worker nodes of the cluster may total, or "none" for no ceiling|
|`--network-group` `<ng-id>`|Network Group to attach the cluster to (default: a new one)|
|`--node-autoprovisioning`|Enable node auto-provisioning (Karpenter), which adds and removes worker nodes as workloads need them|
|`--nodegroup` `<flavor:count>`|Initial node group (format: <flavor>:<count>, e.g.: XS:3)|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|
|`--persistent-storage`|Enable persistent storage (Ceph CSI)|
|`--replication-factor` `<replication-factor>`|Control plane replication factor, of every component with DISTRIBUTED (default: the lowest one of the topology)|
|`--tag` `<tag>`|Tag to set, repeat --tag to set several tags|
|`--topology` `<topology>`|Control plane topology (default: ALL_IN_ONE)|
|`-w`, `--watch`|Watch the deployment until the cluster and its node groups are ready|
|`-y`, `--yes`|Skip confirmation prompts *(deprecated, k8s create no longer asks for a confirmation)*|
|`--zone` `<zone>`|Zone to create the cluster in, by name or ID (default: the zone of the organisation)|

## ➡️ `clever k8s delete` <kbd>Since 4.3.0</kbd>

Delete a Kubernetes cluster

```bash
clever k8s delete <cluster-id|cluster-name> [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`cluster-id\|cluster-name`|Kubernetes cluster ID or name|

### ⚙️ Options

|Name|Description|
|---|---|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|
|`-y`, `--yes`|Skip confirmation prompts|

## ➡️ `clever k8s exec-credential` <kbd>Unreleased</kbd>

Print a short-lived cluster-admin certificate for kubectl, which runs this command by itself with a kubeconfig of k8s get-kubeconfig --exec

```bash
clever k8s exec-credential <cluster-id|cluster-name> [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`cluster-id\|cluster-name`|Kubernetes cluster ID or name|

### ⚙️ Options

|Name|Description|
|---|---|
|`--endpoint` `<endpoint>`|Address of the API server the kubeconfig points at: its public address (default), or its address in the Network Group of the cluster (public, network-group)|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|
|`--validity` `<validity>`|How long each certificate is valid, from 5 minutes to 30 days, e.g.: PT8H, 8h or P7D. A new one replaces it before it expires (default: PT1H)|

### Use it with kubectl

`kubectl` runs this command by itself, as a [credential plugin](https://kubernetes.io/docs/reference/access-authn-authz/authentication/#client-go-credential-plugins). You only need a kubeconfig that asks for it, which holds no secret:

```bash
clever k8s get-kubeconfig my-cluster --exec > my-cluster.kubeconfig
KUBECONFIG=my-cluster.kubeconfig kubectl get nodes
```

It prints an `ExecCredential` in JSON on stdout, with a certificate and its private key. Everything else goes to stderr, with a non-zero exit code when it fails.

### Renewal and revocation

The certificate is kept in the cache directory of the CLI (`~/.cache/clever-cloud/k8s-credentials/`), in a file only the user can read, and used again while more than 20 % of its validity remains. Then the command gets a new one. If it cannot, for instance because the API is unreachable or does not answer within 30 seconds, it prints the current one until it expires, with a warning on stderr.

There is one file per cluster, endpoint, validity and account. The command deletes an expired certificate when it finds one, and `clever logout` deletes all of them, whatever the profile.

A user who loses access to the organisation can no longer renew: the API refuses it, then the command deletes the certificate it kept and fails. The last certificate is not revoked: it works until it expires, within its validity (1 hour by default). Use a shorter `--validity` to end the access sooner.

## ➡️ `clever k8s get` <kbd>Since 4.3.0</kbd>

Get information about a Kubernetes cluster

```bash
clever k8s get <cluster-id|cluster-name> [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`cluster-id\|cluster-name`|Kubernetes cluster ID or name|

### ⚙️ Options

|Name|Description|
|---|---|
|`-F`, `--format` `<format>`|Output format (human, json) (default: human)|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|

## ➡️ `clever k8s get-kubeconfig` <kbd>Since 4.3.0</kbd>

Print a kubeconfig of a Kubernetes cluster, with a new cluster-admin certificate to keep secret

```bash
clever k8s get-kubeconfig <cluster-id|cluster-name> [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`cluster-id\|cluster-name`|Kubernetes cluster ID or name|

### ⚙️ Options

|Name|Description|
|---|---|
|`--endpoint` `<endpoint>`|Address of the API server the kubeconfig points at: its public address (default), or its address in the Network Group of the cluster (public, network-group)|
|`--exec`|Print a kubeconfig without any secret instead: kubectl gets short-lived certificates from clever k8s exec-credential, with the Clever Cloud account of its user|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|
|`--validity` `<validity>`|How long the certificate is valid, from 5 minutes to 30 days, e.g.: PT8H, 8h or P7D (default: a long-lived certificate, PT1H with --exec)|

### Examples

Get a kubeconfig without any secret, for `kubectl` to use your Clever Cloud account (see `clever k8s exec-credential`):

```bash
clever k8s get-kubeconfig my-cluster --exec > my-cluster.kubeconfig
```

Get a kubeconfig that works without the CLI, with a certificate valid 8 hours, in a file only you can read:

```bash
(umask 077 && clever k8s get-kubeconfig my-cluster --validity PT8H > my-cluster.kubeconfig)
```

## ➡️ `clever k8s list` <kbd>Since 4.3.0</kbd>

List Kubernetes clusters

```bash
clever k8s list [options]
```

### ⚙️ Options

|Name|Description|
|---|---|
|`-F`, `--format` `<format>`|Output format (human, json) (default: human)|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|
|`--tag` `<tag>`|Only list the resources with this tag, repeat --tag to require several tags|

## ➡️ `clever k8s nodegroups` <kbd>Since 4.9.0</kbd>

Manage Kubernetes node groups

```bash
clever k8s nodegroups
```

## ➡️ `clever k8s nodegroups create` <kbd>Since 4.9.0</kbd>

Create a node group on a Kubernetes cluster

```bash
clever k8s nodegroups create <cluster-id|cluster-name> <nodegroup-name> <flavor:count> [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`cluster-id\|cluster-name`|Kubernetes cluster ID or name|
|`nodegroup-name`|Node group name (lowercase RFC 1123 subdomain)|
|`flavor:count`|Node group flavor and target node count (format: <flavor>:<count>, e.g.: XS:3)|

### ⚙️ Options

|Name|Description|
|---|---|
|`--description` `<description>`|Free-form node group description|
|`-F`, `--format` `<format>`|Output format (human, json) (default: human)|
|`--label` `<key=value>`|Kubernetes label of the nodes (format: <key>=<value>), repeat --label to set several labels|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|
|`--tag` `<tag>`|Arbitrary tag attached to the node group|
|`--taint` `<key=value:effect>`|Kubernetes taint of the nodes (format: <key>[=<value>]:<effect>, the effect being NoSchedule, PreferNoSchedule or NoExecute), repeat --taint to set several taints|

## ➡️ `clever k8s nodegroups delete` <kbd>Since 4.9.0</kbd>

Delete a node group from a Kubernetes cluster

```bash
clever k8s nodegroups delete <cluster-id|cluster-name> <nodegroup-id|nodegroup-name> [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`cluster-id\|cluster-name`|Kubernetes cluster ID or name|
|`nodegroup-id\|nodegroup-name`|Kubernetes node group ID or name|

### ⚙️ Options

|Name|Description|
|---|---|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|
|`-y`, `--yes`|Skip confirmation prompts|

## ➡️ `clever k8s nodegroups get` <kbd>Since 4.9.0</kbd>

Get information about a Kubernetes node group

```bash
clever k8s nodegroups get <cluster-id|cluster-name> <nodegroup-id|nodegroup-name> [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`cluster-id\|cluster-name`|Kubernetes cluster ID or name|
|`nodegroup-id\|nodegroup-name`|Kubernetes node group ID or name|

### ⚙️ Options

|Name|Description|
|---|---|
|`-F`, `--format` `<format>`|Output format (human, json) (default: human)|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|

## ➡️ `clever k8s nodegroups list` <kbd>Since 4.9.0</kbd>

List the node groups of a Kubernetes cluster

```bash
clever k8s nodegroups list <cluster-id|cluster-name> [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`cluster-id\|cluster-name`|Kubernetes cluster ID or name|

### ⚙️ Options

|Name|Description|
|---|---|
|`-F`, `--format` `<format>`|Output format (human, json) (default: human)|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|

## ➡️ `clever k8s nodegroups nodes` <kbd>Since 5.8.0</kbd>

List the nodes of a Kubernetes node group, newest first

```bash
clever k8s nodegroups nodes <cluster-id|cluster-name> <nodegroup-id|nodegroup-name> [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`cluster-id\|cluster-name`|Kubernetes cluster ID or name|
|`nodegroup-id\|nodegroup-name`|Kubernetes node group ID or name|

### ⚙️ Options

|Name|Description|
|---|---|
|`-F`, `--format` `<format>`|Output format (human, json) (default: human)|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|
|`--status` `<status>`|Only list the nodes with this status (DEPLOYING, DEPLOYED, READY, DRAINING, FAILED, DELETED), repeat --status to list several (default: every status but DELETED)|

## ➡️ `clever k8s nodegroups update` <kbd>Since 4.9.0</kbd>

Update a node group on a Kubernetes cluster

```bash
clever k8s nodegroups update <cluster-id|cluster-name> <nodegroup-id|nodegroup-name> [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`cluster-id\|cluster-name`|Kubernetes cluster ID or name|
|`nodegroup-id\|nodegroup-name`|Kubernetes node group ID or name|

### ⚙️ Options

|Name|Description|
|---|---|
|`--count` `<count>`|Target node count|
|`--description` `<description>`|Free-form node group description|
|`--drain-policy` `<drain-policy>`|What to do with a node whose pods will not leave, with a lower --count or alone to retry a node group whose nodes would not drain: strict keeps it and fails (default), force deletes it after a shorter deadline (strict, force)|
|`--name` `<name>`|Rename the node group|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|
|`--tag` `<tag>`|Arbitrary tag attached to the node group|

## ➡️ `clever k8s quota` <kbd>Since 4.9.0</kbd>

Get the Kubernetes quota of an organisation, its usage by control planes and node groups, and what remains

```bash
clever k8s quota [options]
```

### ⚙️ Options

|Name|Description|
|---|---|
|`-F`, `--format` `<format>`|Output format (human, json) (default: human)|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|

## ➡️ `clever k8s reconcile` <kbd>Since 5.8.0</kbd>

Reinstall the components Clever Cloud manages in a Kubernetes cluster (network, DNS, storage, monitoring…) and remove those of disabled features, reverting the changes made to them; nodes and workloads are not touched

```bash
clever k8s reconcile <cluster-id|cluster-name> [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`cluster-id\|cluster-name`|Kubernetes cluster ID or name|

### ⚙️ Options

|Name|Description|
|---|---|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|
|`-w`, `--watch`|Wait until the cluster is ACTIVE again|

## ➡️ `clever k8s redeploy` <kbd>Since 5.8.0</kbd>

Redeploy a Kubernetes cluster: replace every machine, the control plane then the worker nodes, without changing its version or shape

```bash
clever k8s redeploy <cluster-id|cluster-name> [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`cluster-id\|cluster-name`|Kubernetes cluster ID or name|

### ⚙️ Options

|Name|Description|
|---|---|
|`--drain-policy` `<drain-policy>`|What to do with a node whose pods will not leave: strict keeps it and fails (default), force deletes it after a shorter deadline (strict, force)|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|
|`-w`, `--watch`|Wait until the cluster is ACTIVE again|
|`-y`, `--yes`|Skip confirmation prompts|

## ➡️ `clever k8s resume` <kbd>Since 5.8.0</kbd>

Resume a failed Kubernetes cluster: retry the operation that failed

```bash
clever k8s resume <cluster-id|cluster-name> [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`cluster-id\|cluster-name`|Kubernetes cluster ID or name|

### ⚙️ Options

|Name|Description|
|---|---|
|`--drain-policy` `<drain-policy>`|For a failed redeployment or upgrade, what to do with a node whose pods will not leave: strict keeps it and fails (default, whatever the failed operation used), force deletes it after a shorter deadline (strict, force)|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|
|`-w`, `--watch`|Wait until the cluster is ACTIVE again|

## ➡️ `clever k8s update` <kbd>Since 4.9.0</kbd>

Update the metadata, features, control plane or ceilings of a Kubernetes cluster

```bash
clever k8s update <cluster-id|cluster-name> [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`cluster-id\|cluster-name`|Kubernetes cluster ID or name|

### ⚙️ Options

|Name|Description|
|---|---|
|`--description` `<description>`|Free-form cluster description, an empty one clears it|
|`--disable-node-autoprovisioning`|Disable node auto-provisioning, which uninstalls Karpenter and deletes every NodePool, NodeOverlay and CleverNodeClass of the cluster|
|`--disable-persistent-storage`|Disable persistent storage, once the cluster holds no volume nor snapshot|
|`--enable-node-autoprovisioning`|Enable node auto-provisioning (Karpenter), which adds and removes worker nodes as workloads need them|
|`--enable-persistent-storage`|Enable persistent storage (Ceph CSI)|
|`--flavor` `<flavor>`|Change the flavor of the control plane (the components of a DISTRIBUTED cluster cannot be changed from the CLI yet)|
|`--max-cpu` `<vcpus\|none>`|Most vCPUs the worker nodes of the cluster may total, or "none" for no ceiling|
|`--max-ram` `<gb\|none>`|Most RAM, in GB (10^9 bytes), the worker nodes of the cluster may total, or "none" for no ceiling|
|`--name` `<name>`|Rename the cluster|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|
|`--replication-factor` `<replication-factor>`|Change the replication factor of the control plane (the components of a DISTRIBUTED cluster cannot be changed from the CLI yet)|
|`--topology` `<topology>`|Move the control plane to another topology (ALL_IN_ONE, DEDICATED_COMPUTE)|
|`-y`, `--yes`|Skip confirmation prompts|

## ➡️ `clever k8s version` <kbd>Since 4.9.0</kbd>

Check the version of a Kubernetes cluster, and offer to upgrade it

```bash
clever k8s version <cluster-id|cluster-name> [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`cluster-id\|cluster-name`|Kubernetes cluster ID or name|

### ⚙️ Options

|Name|Description|
|---|---|
|`-F`, `--format` `<format>`|Output format (human, json) (default: human)|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|
|`--workers`|Also report the Kubernetes version the worker nodes run|

## ➡️ `clever k8s version check` <kbd>Since 4.9.0</kbd>

Check the version of a Kubernetes cluster, and offer to upgrade it

```bash
clever k8s version check <cluster-id|cluster-name> [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`cluster-id\|cluster-name`|Kubernetes cluster ID or name|

### ⚙️ Options

|Name|Description|
|---|---|
|`-F`, `--format` `<format>`|Output format (human, json) (default: human)|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|
|`--workers`|Also report the Kubernetes version the worker nodes run|

## ➡️ `clever k8s version update` <kbd>Since 4.9.0</kbd>

Update a Kubernetes cluster to a target version

```bash
clever k8s version update <cluster-id|cluster-name> [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`cluster-id\|cluster-name`|Kubernetes cluster ID or name|

### ⚙️ Options

|Name|Description|
|---|---|
|`--drain-policy` `<drain-policy>`|What to do with a node whose pods will not leave: strict keeps it and fails (default), force deletes it after a shorter deadline (strict, force)|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|
|`--scope` `<scope>`|Part of the cluster to upgrade: all for the control plane then the workers (default), control-plane for the control plane only, workers for the workers only, to the version of the control plane (all, control-plane, workers)|
|`--target` `<version>`|Target version to upgrade to (e.g.: 24, 2.4, 2.4.1)|
