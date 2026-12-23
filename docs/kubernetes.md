# Clever Kubernetes

Clever Cloud allows you to create and manage Kubernetes clusters directly from Clever Tools. Once created and configured, you can use them with `kubectl` or any Kubernetes-compatible tool.

- [Learn more about Kubernetes on Clever Cloud](https://www.clever.cloud/developers/doc/deploy/kubernetes/)

## Prerequisites

Activate `k8s` feature flag to manage Kubernetes clusters:

```
clever features enable k8s
```

Then, check it works with the following command:

```
clever k8s
```

In all the following examples, you can target a specific organisation with the `--org` or `-o` option.

## Create/Delete a Cluster

To create a Kubernetes cluster, you just need a name. Add `--watch` to wait until it is ready:

```
clever k8s create myKubeCluster
clever k8s create myKubeCluster --watch
```

To delete a cluster, with its Network Group when it was created with the cluster, use:

```
clever k8s delete myKubeCluster
```

## List Clusters and Get their information

```
clever k8s list
clever k8s get myKubeCluster
clever k8s activity myKubeCluster
clever k8s quota
```

## Update a Cluster

A cluster must be `ACTIVE` to change its features or its control plane, and both cannot change in the same update:

```
clever k8s update myKubeCluster --enable-persistent-storage
clever k8s update myKubeCluster --topology DEDICATED_COMPUTE --flavor M
clever k8s update myKubeCluster --max-cpu 32 --max-ram none
```

Persistent storage can be disabled once the cluster holds no volume nor snapshot.

## Node auto-provisioning

Node auto-provisioning (Karpenter) adds and removes worker nodes as workloads need them. It starts with a default NodePool, `clever-general-purpose`: to add your own, see the [provider examples](https://github.com/CleverCloud/karpenter-provider-clever-cloud/blob/master/examples/README.md).

```
clever k8s create myKubeCluster --node-autoprovisioning
clever k8s update myKubeCluster --enable-node-autoprovisioning
clever k8s update myKubeCluster --disable-node-autoprovisioning
```

## Upgrade Kubernetes

`version check` offers to upgrade when a newer version is available, `No` by default. In a script, use `version update --target`:

```
clever k8s version check myKubeCluster
clever k8s version update myKubeCluster --target 1.37
```

Upgrading the workers replaces their nodes. A node whose pods will not leave, for instance because of a PodDisruptionBudget, makes the upgrade fail, unless you use `--drain-policy force`.

## Recover a Cluster

When an operation fails, the cluster is `FAILED`: `clever k8s get` shows why, and the cluster can only be resumed or deleted. `resume` retries the operation that failed:

```
clever k8s resume myKubeCluster
```

On an `ACTIVE` cluster, `reconcile` reinstalls the components Clever Cloud manages, and `redeploy` replaces every machine of the cluster:

```
clever k8s reconcile myKubeCluster
clever k8s redeploy myKubeCluster
```

## Manage node groups

```
clever k8s nodegroups create myKubeCluster workers XS:3
clever k8s nodegroups list myKubeCluster
clever k8s nodegroups get myKubeCluster workers
clever k8s nodegroups update myKubeCluster workers --count 5
clever k8s nodegroups nodes myKubeCluster workers
clever k8s nodegroups delete myKubeCluster workers
```

## Get kubeconfig file of a Cluster

Each call creates a new kubeconfig, with a cluster-admin certificate: keep the file secret.

```
(umask 077 && clever k8s get-kubeconfig myKubeCluster > myKubeCluster.kubeconfig)
KUBECONFIG=myKubeCluster.kubeconfig kubectl get nodes
```

The certificate is valid for a long time. To limit it, ask for a duration from 5 minutes to 30 days with `--validity`. Once it expires, get a new kubeconfig:

```
(umask 077 && clever k8s get-kubeconfig myKubeCluster --validity PT8H > myKubeCluster.kubeconfig)
```
