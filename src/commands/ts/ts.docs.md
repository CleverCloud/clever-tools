# 📖 `clever ts` command reference

> [!NOTE]
> 🧪 **Experimental**: This command may change or be removed in future versions.
> Enable with: `clever features enable ts`

## ➡️ `clever ts` <kbd>Unreleased</kbd>

List the Materia TS add-ons, show one, and manage their quotas and tokens

```bash
clever ts [<ts-id|addon-id|addon-name>] [options]
```

### 📥 Arguments

|Name|Description|
|---|---|
|`ts-id\|addon-id\|addon-name`|Add-on/Real ID (or name, if unambiguous) of a Materia TS add-on to show, every one when omitted *(optional)*|

### ⚙️ Options

|Name|Description|
|---|---|
|`-F`, `--format` `<format>`|Output format (human, json) (default: human)|
|`-o`, `--org`, `--owner` `<org-id\|org-name>`|Organisation to target by its ID (or name, if unambiguous)|
