"use client";

import {
  InkeepChatButton,
  InkeepModalSearchAndChat,
  type InkeepBaseSettings,
  type InkeepEmbeddedSearchAndChatFunctions,
  type InkeepSearchSettings,
  type ToolFunction,
} from "@inkeep/cxkit-react";
import { useEffect, useRef, useState } from "react";
import { zodToJsonSchema } from "zod-to-json-schema";
import { provideAnswerConfidenceSchema } from "./tool-call-schemas/support-escalation";

const apiKey = process.env.NEXT_PUBLIC_INKEEP_API_KEY;

export function InkeepScript() {
  const [syncTarget, setSyncTarget] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setSyncTarget(document.documentElement);
  }, []);

  const config = {
    baseSettings: {
      apiKey,
      primaryBrandColor: "#D5E5FF",
      organizationDisplayName: "Your Organization",
      colorMode: {
        sync: syncTarget
          ? {
              target: syncTarget,
              attributes: ["class"],
              isDarkMode: (attrs: Record<string, string | null>) =>
                !!attrs.class?.includes("dark"),
            }
          : undefined,
      },
    } satisfies InkeepBaseSettings,
    aiChatSettings: {
      exampleQuestions: [
        "How do I get started?",
        "What features are available?",
      ],
      getTools: () => [
        {
          type: "function",
          function: {
            name: "provideAnswerConfidence",
            description:
              "Determine how confident the AI assistant was and whether or not to escalate to humans.",
            parameters: zodToJsonSchema(provideAnswerConfidenceSchema),
          },
          renderMessageButtons: ({ args }) => {
            const confidence = args.answerConfidence;
            console.log("🔍 [AI Confidence]:", confidence, "| Explanation:", args.explanation);

            if (["not_confident", "no_sources", "other"].includes(confidence)) {
              console.log("⚠️ [Low Confidence] Showing support ticket button");
              return [
                {
                  label: "Create a support ticket",
                  icon: { builtIn: "IoHelpBuoyOutline" },
                  action: {
                    type: "invoke_callback",
                    callback: ({ conversation }) => {
                      console.log("🎫 [Support Ticket] Button clicked", { conversation });

                      try {
                        const { messages } = conversation;

                        // Build description from user messages
                        const userMessages = messages.filter((msg) => msg.role === "user");
                        const description = userMessages.length > 0
                          ? "Here's what I need help with:\n\n" +
                            userMessages.map((msg) => msg.content).join("\n")
                          : "";

                        console.log("📝 [Ticket Description]:", description);

                        // Build Zendesk URL with prefilled form
                        const params = new URLSearchParams();
                        params.set("ticket_form_id", "YOUR_FORM_ID");
                        params.set("tf_description", description);
                        params.set("tf_subject", "Support request");

                        const url = `https://YOUR_ZENDESK_SUBDOMAIN.zendesk.com/hc/en-us/requests/new?${params.toString()}`;

                        console.log("🌐 [Opening Zendesk]:", url);
                        window.open(url, "_blank");
                      } catch (error) {
                        console.error("❌ [Error] Failed to open support form:", error);
                      }
                    },
                  },
                },
              ];
            }

            console.log("✅ [High Confidence] No button needed");
            return [];
          },
        } as ToolFunction<{
          answerConfidence: string;
          explanation: string;
        }>,
      ],
    },
    modalSettings: {
      shortcutKey: null,
    },
    searchSettings: {
      tabs: [
        ["All", { isAlwaysVisible: true }],
      ],
    } satisfies InkeepSearchSettings,
  };

  const [modalOpen, setModalOpen] = useState(false);
  const modalRef = useRef<InkeepEmbeddedSearchAndChatFunctions>(null);

  useEffect(() => {
    // Open the Inkeep Modal with cmd+k
    window.addEventListener(
      "keydown",
      (event) => {
        if (
          (event.metaKey || event.ctrlKey) &&
          (event.key === "k" || event.key === "K")
        ) {
          event.stopPropagation();
          event.preventDefault();
          setModalOpen(true);
          return false;
        }
      },
      true
    );
  }, []);

  return (
    <>
      <InkeepChatButton {...config} />
      <InkeepModalSearchAndChat
        {...config}
        modalSettings={{
          ...config.modalSettings,
          isOpen: modalOpen,
          onOpenChange: (open) => {
            modalRef.current?.setView("search");
            setModalOpen(open ?? false);
          },
        }}
        ref={modalRef as any}
      />
    </>
  );
}
