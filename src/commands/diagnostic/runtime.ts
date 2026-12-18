import type { CommandContext, CommandResult, RuntimeInfo } from "../types";

export const renderRuntime = (runtime: RuntimeInfo): string => JSON.stringify(runtime);

export const handleRuntime = ({ request }: CommandContext): CommandResult => ({
  text: renderRuntime(request.runtime),
});
