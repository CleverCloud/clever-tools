import { Logger } from '../logger.js';
import { styleText } from './style-text.js';

const LOGO = styleText(
  'green',
  `
 ██████╗██╗     ███████╗██╗   ██╗███████╗██████╗     ██╗  ██╗ █████╗ ███████╗
██╔════╝██║     ██╔════╝██║   ██║██╔════╝██╔══██╗    ██║ ██╔╝██╔══██╗██╔════╝
██║     ██║     █████╗  ██║   ██║█████╗  ██████╔╝    █████╔╝ ╚█████╔╝███████╗
██║     ██║     ██╔══╝  ╚██╗ ██╔╝██╔══╝  ██╔══██╗    ██╔═██╗ ██╔══██╗╚════██║
╚██████╗███████╗███████╗ ╚████╔╝ ███████╗██║  ██║    ██║  ██╗╚█████╔╝███████║
 ╚═════╝╚══════╝╚══════╝  ╚═══╝  ╚══════╝╚═╝  ╚═╝    ╚═╝  ╚═╝ ╚════╝ ╚══════╝

 Your Clever Cloud Kubernetes cluster has been successfully created, it's now starting up!

 To manage it, use the following commands:
   - clever k8s list                                  List your Kubernetes clusters
   - clever k8s get <cluster-id-or-name>              Get information about a specific cluster
   - clever k8s get-kubeconfig <cluster-id-or-name>   Get the kubeconfig file for your cluster
   - clever k8s delete <cluster-id-or-name>           Delete a specific cluster

 Learn more about commands with 'clever k8s --help'

 For more information, read the documentation https://www.clever.cloud/developers/doc/deploy/kubernetes/

 Enjoy!
`,
);

/**
 * Print the logo of a new Kubernetes cluster, only on an interactive terminal
 */
export function printK8sLogo() {
  if (process.stdout.isTTY) {
    Logger.println(LOGO);
  }
}
