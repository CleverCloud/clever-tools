/**
 * The `--org` option to repeat in a suggested command, empty when the command targets the personal space
 * @param {{ orga_id?: string, orga_name?: string }} [orgIdOrName]
 * @returns {string}
 */
export function formatOrgOption(orgIdOrName) {
  return orgIdOrName != null ? ` --org "${orgIdOrName.orga_id || orgIdOrName.orga_name}"` : '';
}
