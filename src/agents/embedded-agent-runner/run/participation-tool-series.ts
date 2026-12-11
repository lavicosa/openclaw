import type { OpenClawConfig } from "../../../config/types.openclaw.js";
import { resolvePluginCodeModeExecutor } from "../../../plugins/code-mode-executor.js";
import { isCodeModeEngagedForModel, resolveCodeModeConfig } from "../../code-mode-runtime.js";
import type { ParticipationCeiling } from "../../participation-ceiling.js";

type ParticipationCodeModeAttempt = {
  config?: OpenClawConfig;
  provider: string;
  modelId: string;
  model?: { compat?: unknown };
  codeModeOverride?: boolean | "auto";
  participationCeiling?: ParticipationCeiling;
};

export function participationDisablesCodeMode(
  attempt: ParticipationCodeModeAttempt,
  agentId: string,
): boolean {
  if (!attempt.participationCeiling) {
    return false;
  }
  const { executor } = resolveCodeModeConfig(attempt.config, agentId, {
    provider: attempt.provider,
    modelId: attempt.modelId,
  });
  if (executor !== "quickjs") {
    return true;
  }
  try {
    resolvePluginCodeModeExecutor(executor, attempt.config);
    return false;
  } catch {
    return true;
  }
}

export function participationSplitsToolSeries(
  attempt: ParticipationCodeModeAttempt,
  agentId: string,
): boolean {
  if (!participationDisablesCodeMode(attempt, agentId)) {
    return false;
  }
  const codeMode = resolveCodeModeConfig(attempt.config, agentId, {
    provider: attempt.provider,
    modelId: attempt.modelId,
  });
  return isCodeModeEngagedForModel(
    { enabled: attempt.codeModeOverride ?? codeMode.enabled },
    attempt.model,
  );
}
