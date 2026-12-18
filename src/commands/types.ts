import type { JsonObject } from "../cards/builders";
import type { OperationsRepository } from "../data/ports";

export interface ConversationState {
  count: number;
}

export interface RuntimeInfo {
  nodeversion: string;
  sdkversion: string;
}

export interface CommandRequest {
  command: string;
  rest: string;
  text: string;
  state: ConversationState;
  activity: unknown;
  runtime: RuntimeInfo;
}

export interface CommandResult {
  text: string;
  card?: JsonObject;
  nextCount?: number;
  reset?: boolean;
}

export interface CommandContext {
  request: CommandRequest;
  operations: OperationsRepository;
}

export type CommandHandler = (context: CommandContext) => CommandResult;
