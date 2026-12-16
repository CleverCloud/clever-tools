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

## ➡️ `clever k8s add-persistent-storage` <kbd>Since 4.3.0</kbd>

Activate persistent storage to a deployed Kubernetes cluster

```bash
clever k8s add-persistent-storage <cluster-id|cluster-name> [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`cluster-id\|cluster-name`|Kubernetes cluster ID or name|

### ⚙️ Options

|Name|Description|
|---|---|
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
|`--autoscaling`|Enable node auto-provisioning, same as --node-autoprovisioning *(deprecated, use `--node-autoprovisioning` instead)*|
|`--cluster-version` `<cluster-version>`|Kubernetes version to deploy (e.g.: 1.36)|
|`--description` `<description>`|Free-form cluster description|
|`--flavor` `<flavor>`|Control plane flavor|
|`--node-autoprovisioning`|Enable node autoscaling via node auto-provisioning, powered by Karpenter|
|`--nodegroup` `<flavor:count>`|Initial node group (format: <flavor>:<count>, e.g.: XS:3)|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|
|`--persistent-storage`|Enable persistent storage (Ceph CSI)|
|`--replication-factor` `<replication-factor>`|Control plane replication factor|
|`--tag` `<tag>`|Tag to set, repeat --tag to set several tags|
|`--topology` `<topology>`|Cluster topology (must be set with --flavor and --replication-factor)|
|`-w`, `--watch`|Watch the deployment until the cluster is deployed|
|`-y`, `--yes`|Skip confirmation prompts|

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
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|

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
|`--autoscaling`|Enable cluster autoscaler for this node group (requires --min and --max) *(deprecated, it has no effect, node auto-provisioning scales the cluster nodes)*|
|`--description` `<description>`|Free-form node group description|
|`--max` `<max>`|Maximum node count when autoscaling is enabled *(deprecated, it has no effect, node auto-provisioning scales the cluster nodes)*|
|`--min` `<min>`|Minimum node count when autoscaling is enabled *(deprecated, it has no effect, node auto-provisioning scales the cluster nodes)*|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|
|`--tag` `<tag>`|Arbitrary tag attached to the node group|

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
|`--autoscaling`|Enable the cluster autoscaler for this node group *(deprecated, it has no effect, node auto-provisioning scales the cluster nodes)*|
|`--count` `<count>`|Target node count|
|`--description` `<description>`|Free-form node group description|
|`--disable-autoscaling`|Disable the cluster autoscaler for this node group *(deprecated, it has no effect, node auto-provisioning scales the cluster nodes)*|
|`--max` `<max>`|Maximum node count (autoscaling bound) *(deprecated, it has no effect, node auto-provisioning scales the cluster nodes)*|
|`--min` `<min>`|Minimum node count (autoscaling bound) *(deprecated, it has no effect, node auto-provisioning scales the cluster nodes)*|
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

## ➡️ `clever k8s reconcile` <kbd>Unreleased</kbd>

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

## ➡️ `clever k8s redeploy` <kbd>Unreleased</kbd>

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
|`-y`, `--yes`|Skip confirmation prompts|

## ➡️ `clever k8s resume` <kbd>Unreleased</kbd>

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

## ➡️ `clever k8s update` <kbd>Since 4.9.0</kbd>

Update a Kubernetes cluster metadata or features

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
|`--autoscaling`|Enable node auto-provisioning, same as --node-autoprovisioning *(deprecated, use `--node-autoprovisioning` instead)*|
|`--description` `<description>`|Free-form cluster description, an empty one clears it|
|`--disable-autoscaling`|Disable node auto-provisioning enabled with --autoscaling *(deprecated, only needed on a cluster where `--autoscaling` was used)*|
|`--disable-node-autoprovisioning`|Disable node autoscaling via node auto-provisioning, uninstalls Karpenter|
|`--name` `<name>`|Rename the cluster|
|`--node-autoprovisioning`|Enable node autoscaling via node auto-provisioning, powered by Karpenter|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|

## ➡️ `clever k8s version` <kbd>Since 4.9.0</kbd>

Check a Kubernetes cluster deployed version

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

## ➡️ `clever k8s version check` <kbd>Since 4.9.0</kbd>

Check a Kubernetes cluster deployed version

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
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|
|`--target` `<version>`|Target version to upgrade to (e.g.: 24, 2.4, 2.4.1)|
