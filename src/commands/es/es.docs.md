# 📖 `clever es` command reference

> [!NOTE]
> 🧪 **Experimental**: This command may change or be removed in future versions.
> Enable with: `clever features enable es`

## ➡️ `clever es` <kbd>Since 5.6.0</kbd>

Manage Elasticsearch clusters

```bash
clever es
```

### Notes

* Managed Elasticsearch clusters are an alpha feature. Your organisation must be allowlisted, otherwise the API answers `403` with `isn't allow-listed for the requested resource`.
* A cluster has at least 3 nodes, all on the same plan. It has no public address: only the members of its Network Group can reach it, over HTTPS on port `8081`.
* Without `--org`, the commands target your personal space. Add `--org <ID or name>` for an organisation.
* Reading the credentials (`clever es get --with-credentials`) requires the Admin role, creating and deleting a cluster the Admin or Manager role.

### Examples

Create a cluster in an existing Network Group, wait for it to be deployed, then read its credentials:

```bash
clever es create my-es-cluster --plan M --nodes 3 --es-version 9 --network-group my-ng --watch
clever es get my-es-cluster --with-credentials
```

## ➡️ `clever es create` <kbd>Since 5.6.0</kbd>

Create an Elasticsearch cluster

```bash
clever es create --plan <plan> --es-version <es-version> <cluster-name> [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`cluster-name`|Elasticsearch cluster name|

### ⚙️ Options

|Name|Description|
|---|---|
|`--es-version` `<es-version>`|Elasticsearch version, full or partial (e.g.: 9, 9.4, 9.4.9) **(required)**|
|`--plan` `<plan>`|Plan of each node (e.g.: M) **(required)**|
|`--network-group` `<ng-id\|ng-label>`|Network Group to join by its ID or label (by default, a Network Group is created with the cluster)|
|`--nodes` `<nodes>`|Number of nodes (3 minimum) (default: 3)|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|
|`-w`, `--watch`|Watch the deployment until the cluster is deployed|

### Notes

The API checks the plan and the version, and its error lists the valid values when one is unknown. A partial version (`9` or `9.4`) is resolved by the API to the highest matching release.

### Examples

Create a cluster with the plan `M` and the latest 9.x version. A Network Group is created with the cluster, and deleted with it:

```bash
clever es create my-es-cluster --plan M --es-version 9
```

Choose the number of nodes and a 9.4 version, join an existing Network Group of an organisation and wait until the cluster is deployed:

```bash
clever es create my-es-cluster --plan L --nodes 5 --es-version 9.4 --network-group my-ng --org my-org --watch
```

## ➡️ `clever es delete` <kbd>Since 5.6.0</kbd>

Delete an Elasticsearch cluster

```bash
clever es delete <cluster-id|cluster-name> [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`cluster-id\|cluster-name`|Elasticsearch cluster ID or name|

### ⚙️ Options

|Name|Description|
|---|---|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|
|`-y`, `--yes`|Skip confirmation prompts|

### Notes

The deletion is immediate and permanent: unlike add-ons, there is no grace period and all the data of the cluster is lost. A Network Group you passed at creation is kept, the one created with the cluster is deleted with it. Deleting an organisation does not delete its clusters.

### Examples

Delete a cluster without the confirmation:

```bash
clever es delete my-es-cluster --yes
```

## ➡️ `clever es get` <kbd>Since 5.6.0</kbd>

Get information about an Elasticsearch cluster

```bash
clever es get <cluster-id|cluster-name> [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`cluster-id\|cluster-name`|Elasticsearch cluster ID or name|

### ⚙️ Options

|Name|Description|
|---|---|
|`-F`, `--format` `<format>`|Output format (human, json) (default: human)|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|
|`--with-credentials`|Include the password of the cluster user in the output (requires the Admin role)|

### Examples

Show a cluster by name, then by ID:

```bash
clever es get my-es-cluster
clever es get elasticsearchCluster_<uuid>
```

Get the username and password of the cluster user, in JSON (the password is added at the top level):

```bash
clever es get my-es-cluster --with-credentials -F json | jq -r '.username, .password'
```

## ➡️ `clever es list` <kbd>Since 5.6.0</kbd>

List Elasticsearch clusters

```bash
clever es list [options]
```

### ⚙️ Options

|Name|Description|
|---|---|
|`-F`, `--format` `<format>`|Output format (human, json) (default: human)|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|
