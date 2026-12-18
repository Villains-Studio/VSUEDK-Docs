import ArchitectureDiagram from "@site/src/components/ArchitectureDiagram";
import DesignerTypes from "@site/src/components/DesignerTypes";
import GuideJumpLinks from "@site/src/components/GuideJumpLinks";
import architectureDiagram from "@site/src/data/uml/gameplay-llm-suite.json";
import BlueprintNodeCatalog from "@site/src/components/BlueprintNodeCatalog";
import blueprintNodes from "@site/src/data/blueprints/gameplay-llm-suite.json";

# Gameplay LLM Suite

Gameplay LLM Suite separates asynchronous text generation from in-world presentation. On the UE 5.7 preview baseline, the plugin contains the `AICommunicationSystem` transport module and the `AINpcPersona` adapter. It does not own your dialogue UI, synthesized voice, gameplay decisions, model downloads, or persistent conversation history.

<GuideJumpLinks designerTypes={architectureDiagram.designerTypes} />

<DesignerTypes data={architectureDiagram} blueprint={blueprintNodes} />

## Blueprint node reference

<BlueprintNodeCatalog data={blueprintNodes} architecture={architectureDiagram} guideSlug="gameplay-llm-suite" />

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

## Request lifecycle and limits

The default provider is configured when the game-instance subsystem initializes. Reconfigure it deliberately if your runtime uses different settings. The local process is a separate dependency on the **same machine as the caller**: for authoritative NPCs on a dedicated server, a player's local model process is not enough. For a listen server, the host is the authority.

| Boundary | UE 5.7 preview behavior |
| --- | --- |
| Messages | 1–24 messages, final role must be User; only System, User and Assistant are accepted. |
| Text budget | No whitespace-only message; at most 4,000 characters per message or 12,000 combined. |
| Concurrency | Up to four pending requests in a game instance. Additional requests report busy; the plugin does not queue them. |
| Reply | A non-empty text reply, limited to 1,500 characters, or an error. The local HTTP provider has a 15-second timeout. |
| Shutdown | Outstanding callbacks are discarded on game-instance teardown; callers should dispose pending UI with their own lifetime. |

Bind a completion handler before making a request. Validate widget/actor lifetime before updating the display; callback timing is not a gameplay clock. Keep each NPC interaction to one outstanding request or attach a project-side request ID. For example, on conversation close, invalidate the UI's request ID so a late reply cannot appear in the next conversation. This does not cancel the underlying request.

## Assemble context without giving the model gameplay authority

For a single status response, send factual scene context such as "The workshop is closed; the spare fuses are at the desk." Keep this short and derive it from your game state. If you want continuity, keep a small bounded history per conversation in the consuming system and use the transport API with your own message array. The persona convenience API builds only a system message and the current user message; it does not append previous turns.

The component loads its selected persona at authoritative Begin Play. The JSON file must be at most 16 KiB, use schema version 1, and provide nonblank display name and personality strings. Optional background and response style must also be strings when present. The ID is 1–64 letters, digits, underscores or hyphens; reserved filename names are not accepted. The player input limit is 1,200 characters and scene context limit is 700 characters. A failed reload clears the previously loaded persona so your UI can show a deliberate fallback rather than silently using outdated data.

In multiplayer, the server should validate the caller and intended NPC, cap request rate, and send the reply only to the requesting player unless the design intentionally makes dialogue public. Treat the response as presentation text. A fabricated sentence such as "I unlocked the door" should not unlock anything; door state remains owned by gameplay logic.

## Isolate failures before a playtest

1. On the machine running the authority, test a plain request with a short message and known model.
2. Request a persona response with a valid asset, then reproduce using the sample JSON and observe the same loaded state.
3. Switch the model alias to a nonexistent value or stop the local process. Confirm your UI ends the pending state and shows a fallback; a successful provider configuration only validates settings.
4. Trigger a fifth overlapping request, test a malformed JSON persona, then leave the map or close the game while a request is pending. Ensure neither errors nor late responses can leave interaction permanently disabled.

This preview documents the transport and persona adapters in the versioned baseline. Provider replacement via C++ is an extension point, not a built-in cloud mode or automatic cloud-to-local fallback. This baseline does not provide an editor model-download catalog.

## Configuration reference

There is no suite-specific Project Settings panel in this preview. Configure the transport through its game-instance subsystem. The model alias is a name chosen by your local host; set it explicitly to one your process serves. The default port is 8080 and the output budget defaults to 192 tokens. Accepted ranges are 1–65,535 and 16–512 respectively; the model alias must not be blank or exceed 128 characters. These limits validate configuration, not model availability. The packaging filter controls distributable documentation, not inference settings.

On the actor component, **Persona Source** defaults to **Data Asset**. **Persona Asset** is empty until assigned, and **Persona ID** is empty until entered. Only the field for the selected source is consulted. Persona Data Asset fields start empty. The two mandatory fields are **Display Name** and **Personality**; **Background** and **Response Style** add optional context.

## Blueprint API

- **Configure Local Provider** on the game-instance subsystem accepts a configuration struct and returns whether the values were accepted. Call once during setup, or deliberately when swapping the local model; do not call it on each conversation.
- **Request AI Text** requires an ordered array of messages and a bound completion event. Build the messages, finish on a User message and issue the request. Split the result into Text and Error; do not use Text on failure. An unbound event is ignored.
- **Has Loaded Persona** reads the component's local state. On the authority, check after Begin Play or after **Reload Persona**. Reload outputs an error string and returns false when source validation or reading fails.
- **Request Persona Reply** takes player text, optional scene context, and the same result event. Use it after the persona loads, on authority only. It does not notify a client or transport replicated messages.

## C++ classes and extension points

- **UAICommunicationSubsystem** is created by Unreal per game instance. Retrieve it through the current game instance; never construct another subsystem for each NPC. **GenerateText** accepts messages by value and a completion function taking the result. Work through it to apply request validation and the shared concurrency limit.
- **IAITextProvider** is the C++ adapter interface. Implement **Generate** to accept the message array and complete once on the game thread, with either text or an error. Create your provider as a shared object, then call **SetProvider**. Future calls use the replacement; outstanding requests retain the provider they started with.
- **FLocalAITextProvider** is the private local HTTP implementation. Consumers use **ConfigureLocalProvider**, or C++ callers can use **MakeLocalAITextProvider** with port, model name and token budget to obtain the adapter. Do not construct the private class or bypass subsystem validation accidentally. The built-in adapter is loopback-only.
- **FPendingRequest** is the subsystem's private entry holding the original provider and callback until completion or teardown. It is not a request handle or a cancellation API.
- **FAITextModelConfig**, **FAITextMessage** and **FAITextResult** are data structures. Construct messages from **EAITextRole** and text, pass a config to setup, and inspect **IsSuccess** or the fields after a response. Role defaults to User; text and errors are initially empty.
- **UAINpcPersonaAsset** is authored as a Data Asset and stores **FAINpcPersonaData**, the four configured persona strings. Reuse an asset when NPCs intentionally share the same instructions.
- **UAINpcPersonaComponent** is attached to the actor through Blueprint or created as a component in C++. It loads its persona at authoritative Begin Play, then translates each request into messages for the game-instance subsystem. It neither owns a model nor provides conversation memory.

To test a C++ consumer independently, install a fake provider that returns “The fuse is in the left drawer.” Test display, one empty reply and one explicit provider error. Restore the normal provider after the test. The internal automation fixtures validate message and JSON acceptance; they are not integration APIs or model smoke tests.

## UML and architecture

<ArchitectureDiagram data={architectureDiagram} blueprint={blueprintNodes} diagramId="uml-gameplay-llm-suite" />
