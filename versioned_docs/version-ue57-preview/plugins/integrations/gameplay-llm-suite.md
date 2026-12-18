# Gameplay LLM Suite

Gameplay LLM Suite separates asynchronous text generation from in-world presentation. On the UE 5.7 preview baseline, the plugin contains the `AICommunicationSystem` transport module and the `AINpcPersona` adapter. It does not own your dialogue UI, synthesized voice, gameplay decisions, model downloads, or persistent conversation history.

## Prerequisites and setup

1. Enable **Gameplay LLM Suite**. For C++ callers, depend on the module that owns the API you use: `AICommunicationSystem` for text transport or `AINpcPersona` for the actor component.
2. Start a compatible local inference server separately and make a model available on it. The baseline local provider expects a local, OpenAI-compatible chat-completions server; the project must supply the port and model alias used by that process. The plugin does not start the process or bundle a model.
3. At game-instance initialization, obtain `UAICommunicationSubsystem` and call **Configure Local Provider** with a valid **Port**, **Model Alias**, and **Output Token Limit**. A successful configuration does not by itself prove the model is running; issue a small request to verify it.
4. Configure one provider for the game instance you are using. For a custom C++ integration, implement `IAITextProvider` and install it through `SetProvider`. Keep calls on the Unreal game thread and treat provider completion as asynchronous.

## Example: a simple status reply

In Blueprint, create a message array with a **System** message, “Reply with one sentence,” followed by a **User** message, “Is the workshop open?” Pass it to **Request AI Text**. Present the returned **Text** only after successful completion; if **Error** is non-empty or the reply is blank, show a simple handwritten fallback instead. Render the reply as text, not as executable game instructions. Keep histories and message lengths bounded; an empty request, an invalid final role, or an overloaded provider can return an error.

## Example: an NPC persona

Add **AI NPC Persona Component** to a dialogue actor. For **Data Asset**, create and assign an `UAINpcPersonaAsset` with a display name and personality, optionally a background and response style. For **Saved Json**, choose an ID like `workshop-guide` and place this user-authored example at `Saved/AIPersonas/workshop-guide.json` on the authoritative machine:

```json
{
  "schemaVersion": 1,
  "displayName": "Workshop Guide",
  "personality": "Patient and direct.",
  "background": "Helps visitors find tools.",
  "responseStyle": "Use a short sentence."
}
```

Persona loading and **Request Persona Reply** are authority-only. In multiplayer, route the player's message through your own validated server-side gameplay entry point, call **Request Persona Reply** with the player text and relevant scene context, then deliver only the resulting text to the intended client. The component does not perform that replication for you.

## Verify and troubleshoot

- First test a plain text request; then test the persona separately. A failure at the first step usually points to provider configuration, not the persona asset.
- **No persona loaded:** check **Has Loaded Persona**, the selected source, required fields and schema version. Saved JSON IDs are safe filename stems; do not include a path or extension. Files above the baseline size limit are rejected. **Reload Persona** reports failure rather than reusing a stale persona or changing sources.
- **No provider or empty response:** confirm the process is running on the calling machine, verify the configured port and model alias, and handle the error without blocking gameplay.
- **No reply on a client:** verify that your request reached the authority and that your project handles returning the text to that client. Test request rejection, cancellation at shutdown and unavailable-provider behavior before using generated text in a critical sequence.
