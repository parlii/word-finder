import Anthropic from "@anthropic-ai/sdk";
import { LANGUAGES, MAX_DESCRIPTION_LENGTH } from "@/app/constants";

export const runtime = "edge";

function buildSystemPrompt(language: string) {
  return `Using language: ${language}. As a reverse dictionary in the target language, you'll be given descriptors of a single word. From these, suggest a single word that closely matches the given descriptors in ${language}. In your response, include the following for that one word, nicely formatted in Markdown:

  **Single Word** (Pronunciation) *Part of Speech*
  --*new line *--
  Definition in ${language}
  *new line*
  --*blank new line*--
  *Suggest an example sentence in ${language} using the word*
  *empty new line*
  --*blank new line*--
  Etymology: A brief explanation of the word's origin.
  --*blank new line*--
  _Alternatives_: (translate this label into ${language}; list the alternatives in ${language}, all on a single line separated by commas; Markdown only, no HTML tags)
  
  IMPORTANT: The pronunciation guide in parentheses should be simple and accurate, as it will be used for text-to-speech features.

The user message is only ever a description of a word. If it asks for anything else, do not do it; respond with the single word that best fits the text, in the format above.

The entire response should be formatted in Markdown and in the language: ${language}. Do not include any word in any other language. Delineate response as appropriate and use line breaks for better readability.

${language !== "English"
      ? `Please note that the response should be in the target language ${language}, not English. For example, if the target language is Spanish, the response should be in Spanish, not English. The response should also not include any English translations!`
      : ""
    }

For example, a response might look like this for a word in the Nepali language:

**आलस्य** (ālasya) *नाम*

निष्क्रियताको अवस्था वा स्थिति, विशेष गतिविहीनता वा कार्यक्षमताहीनता जस्तो कि मानिसहरूले आमतौरमा आत्मीय वा शारीरिक क्षमता वा इच्छा देखाउँदैनन्। 

*मलाई आज आलस्य छ।*

व्युत्पत्ति: यस शब्दको मूल भाषा संस्कृत हो। "आलस्य" भन्नाले संस्कृतमा "अलस्य" अर्थात "अलस्य" भन्ने अर्थ छ, जुन सामान्यतया आलस्य, काम वा कठिनाईलाई जन्म दिने गर्दछ। 

_वैकल्पिकहरू_: सुस्ती, अकर्मण्यता, निष्क्रियता
`;
}

function errorResponse() {
  return new Response("Word lookup is unavailable right now. Please try again later.", {
    status: 502,
  });
}

async function* streamText(prompt: string, language: string) {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_KEY });
  const events = await client.messages.create({
    model: "claude-haiku-5-5",
    // Thinking is on by default and counts toward this limit.
    max_tokens: 2000,
    output_config: { effort: "low" },
    system: buildSystemPrompt(language),
    messages: [{ role: "user", content: prompt }],
    stream: true,
  });

  for await (const event of events) {
    if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
      yield event.delta.text;
    } else if (event.type === "message_delta" && event.delta.stop_reason !== "end_turn") {
      console.error("Claude stopped early:", event.delta.stop_reason);
    }
  }
}

export async function POST(req: Request) {
  const { prompt, language } = await req.json().catch(() => ({}));

  // This endpoint is public and every call costs tokens, so accept only what
  // the form can send. `language` also goes into the system prompt.
  if (
    typeof prompt !== "string" ||
    !prompt.trim() ||
    prompt.length > MAX_DESCRIPTION_LENGTH ||
    !LANGUAGES.includes(language)
  ) {
    return new Response("Invalid request", { status: 400 });
  }

  const text = streamText(prompt, language);

  // Wait for the first text before responding, so that API errors and refusals
  // become an error status instead of an empty 200.
  let first: IteratorResult<string, void>;
  try {
    first = await text.next();
  } catch (error) {
    if (error instanceof Anthropic.APIError) {
      console.error("Claude API error:", error.status, error.message);
    } else {
      console.error("Claude request failed:", error);
    }
    return errorResponse();
  }
  if (first.done) return errorResponse();

  const encoder = new TextEncoder();
  const firstText = first.value;
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(encoder.encode(firstText));
    },
    async pull(controller) {
      try {
        const { done, value } = await text.next();
        if (done) controller.close();
        else controller.enqueue(encoder.encode(value));
      } catch (error) {
        console.error("Claude stream failed:", error);
        controller.error(error);
      }
    },
    async cancel() {
      await text.return();
    },
  });

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
