# 📖 `clever es` command reference

> [!NOTE]
> 🧪 **Experimental**: This command may change or be removed in future versions.
> Enable with: `clever features enable es`

## ➡️ `clever es` <kbd>Unreleased</kbd>

Manage Elasticsearch clusters

```bash
clever es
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
