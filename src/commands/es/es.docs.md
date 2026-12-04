# 📖 `clever es` command reference

> [!NOTE]
> 🧪 **Experimental**: This command may change or be removed in future versions.
> Enable with: `clever features enable es`

## ➡️ `clever es` <kbd>Unreleased</kbd>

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

Choose a plan and a version, create a cluster in an existing Network Group and wait for it to be deployed:

```bash
clever es plans
clever es versions
clever es create my-es-cluster --plan M --nodes 3 --es-version 9 --network-group my-ng --watch
```

## ➡️ `clever es create` <kbd>Unreleased</kbd>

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
|`--es-version` `<es-version>`|Elasticsearch version, full or partial, see `clever es versions` (e.g.: 9, 9.4, 9.4.9) **(required)**|
|`--plan` `<plan>`|Plan of each node, see `clever es plans` (e.g.: M) **(required)**|
|`--network-group` `<ng-id\|ng-label>`|Network Group to join by its ID or label (by default, a Network Group is created with the cluster)|
|`--nodes` `<nodes>`|Number of nodes (3 minimum) (default: 3)|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|
|`-w`, `--watch`|Watch the deployment until the cluster is deployed|

### Examples

Create a cluster with the latest 9.x version and let Clever Cloud create its Network Group (deleted with the cluster):

```bash
clever es create my-es-cluster --plan M --es-version 9
```

Create a cluster in an organisation, in an existing Network Group, and wait for the deployment (10 to 30 minutes):

```bash
clever es create my-es-cluster --plan L --nodes 5 --es-version 9.4 --network-group my-ng --org my-org --watch
```

## ➡️ `clever es delete` <kbd>Unreleased</kbd>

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
|`-w`, `--watch`|Watch the deletion until the cluster is gone|
|`-y`, `--yes`|Skip confirmation prompts|

### Notes

The deletion is immediate and permanent: unlike add-ons, there is no grace period and all the data of the cluster is lost. A Network Group you passed at creation is kept, the one created with the cluster is deleted with it. Deleting an organisation does not delete its clusters.

### Examples

Delete a cluster without confirmation and wait until it is gone:

```bash
clever es delete my-es-cluster --yes --watch
```

## ➡️ `clever es get` <kbd>Unreleased</kbd>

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

## ➡️ `clever es list` <kbd>Unreleased</kbd>

List Elasticsearch clusters

```bash
clever es list [options]
```

### ⚙️ Options

|Name|Description|
|---|---|
|`-F`, `--format` `<format>`|Output format (human, json) (default: human)|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|

## ➡️ `clever es plans` <kbd>Unreleased</kbd>

List the plans available for Elasticsearch clusters (the size of each node)

```bash
clever es plans [options]
```

### ⚙️ Options

|Name|Description|
|---|---|
|`-F`, `--format` `<format>`|Output format (human, json) (default: human)|

## ➡️ `clever es versions` <kbd>Unreleased</kbd>

List the versions available for Elasticsearch clusters

```bash
clever es versions [options]
```

### ⚙️ Options

|Name|Description|
|---|---|
|`-F`, `--format` `<format>`|Output format (human, json) (default: human)|
