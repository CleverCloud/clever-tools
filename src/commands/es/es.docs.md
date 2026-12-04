# 📖 `clever es` command reference

> [!NOTE]
> 🧪 **Experimental**: This command may change or be removed in future versions.
> Enable with: `clever features enable es`

## ➡️ `clever es` <kbd>Unreleased</kbd>

Manage Elasticsearch clusters

```bash
clever es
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
